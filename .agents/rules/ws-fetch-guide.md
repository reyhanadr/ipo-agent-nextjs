---
trigger: manual
---

# WebSocket Implementation Guide

This document defines the standard operating procedure for implementing real-time, bidirectional WebSocket communication in our Next.js application. We maintain the **layered architecture pattern** for separation of concerns while handling the unique requirements of WebSocket connections.

## 1. Core Philosophy: The Layered Architecture for WebSockets

To keep the codebase clean, testable, and scalable, WebSocket management is divided into three distinct layers. UI components must **never** directly instantiate or manage WebSocket connections; they should only know how to subscribe and consume data.

1. **Service Layer (`src/services/`)**: Manages WebSocket connection lifecycle (connect, reconnect, disconnect), handles URL construction, authentication headers, and message serialization. Returns a connection manager interface.
2. **Hook Layer (`src/hooks/`)**: Provides React hooks that manage subscription state, handle reconnections, and expose data streams. Manages component-level subscription/unsubscription and local state updates.
3. **Component Layer (`src/components/` & `src/app/`)**: Consumes WebSocket data via hooks. Only concerns itself with rendering data and emitting user actions.

---

## 2. WebSocket Lifecycle & Connection Management

### Connection States
Every WebSocket connection progresses through these states:
- **CONNECTING**: Initial connection attempt
- **OPEN**: Connection established, ready to send/receive
- **CLOSING**: Graceful disconnection in progress
- **CLOSED**: Connection terminated

### Reconnection Strategy
Implement exponential backoff with jitter to prevent thundering herd:
- Initial retry: 1 second
- Backoff multiplier: 1.5x per failed attempt
- Max interval: 30 seconds
- Max retries: Unlimited (with backoff cap)

---

## 3. Implementation Step-by-Step

### Step 1: The Service Layer (`services/ws-manager.service.ts`)

Create a centralized WebSocket manager that handles connection logic, subscriptions, and message routing.

```typescript
// src/services/ws-manager.service.ts
import { EventEmitter } from 'events';

export type WSMessage = {
  type: string;
  payload?: any;
  id?: string;
};

export type ConnectionConfig = {
  url: string;
  reconnectAttempts?: number;
  reconnectInterval?: number;
  heartbeatInterval?: number;
  token?: string;
};

class WebSocketManager extends EventEmitter {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = Infinity;
  private reconnectInterval = 1000;
  private reconnectMultiplier = 1.5;
  private maxReconnectInterval = 30000;
  private heartbeatInterval = 30000;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private messageQueue: WSMessage[] = [];
  private subscriptions = new Map<string, Set<(data: any) => void>>();

  constructor(config: ConnectionConfig) {
    super();
    this.url = config.url;
    this.maxReconnectAttempts = config.reconnectAttempts || Infinity;
    this.reconnectInterval = config.reconnectInterval || 1000;
    this.heartbeatInterval = config.heartbeatInterval || 30000;
  }

  /**
   * Establish WebSocket connection
   */
  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('[WS] Connected');
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          this.flushMessageQueue();
          this.emit('open');
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WSMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (err) {
            console.error('[WS] Failed to parse message:', err);
          }
        };

        this.ws.onerror = (error) => {
          console.error('[WS] Error:', error);
          this.emit('error', error);
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('[WS] Disconnected');
          this.stopHeartbeat();
          this.emit('close');
          this.attemptReconnect();
        };
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Send a message through the WebSocket
   */
  public send(message: WSMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      this.messageQueue.push(message);
    }
  }

  /**
   * Subscribe to a specific message type
   */
  public subscribe(type: string, callback: (data: any) => void): () => void {
    if (!this.subscriptions.has(type)) {
      this.subscriptions.set(type, new Set());
    }
    this.subscriptions.get(type)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.subscriptions.get(type)?.delete(callback);
    };
  }

  /**
   * Handle incoming messages and route to subscribers
   */
  private handleMessage(message: WSMessage): void {
    const { type, payload } = message;
    const callbacks = this.subscriptions.get(type);
    if (callbacks) {
      callbacks.forEach((callback) => callback(payload));
    }
  }

  /**
   * Gracefully disconnect
   */
  public disconnect(): void {
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.subscriptions.clear();
    this.messageQueue = [];
  }

  /**
   * Attempt reconnection with exponential backoff
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[WS] Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const backoffTime = Math.min(
      this.reconnectInterval * Math.pow(this.reconnectMultiplier, this.reconnectAttempts - 1),
      this.maxReconnectInterval
    );

    console.log(`[WS] Reconnecting in ${backoffTime}ms (attempt ${this.reconnectAttempts})`);
    setTimeout(() => this.connect().catch(console.error), backoffTime);
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      this.send({ type: 'ping' });
    }, this.heartbeatInterval);
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  /**
   * Send queued messages after reconnection
   */
  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) this.send(message);
    }
  }

  /**
   * Get connection status
   */
  public isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// Singleton instance
let wsManager: WebSocketManager | null = null;

export const initializeWebSocket = (config: ConnectionConfig): WebSocketManager => {
  wsManager = new WebSocketManager(config);
  return wsManager;
};

export const getWebSocketManager = (): WebSocketManager => {
  if (!wsManager) {
    throw new Error('[WS] WebSocket manager not initialized. Call initializeWebSocket first.');
  }
  return wsManager;
};
```

### Step 2: The Hook Layer (`hooks/subscriptions/`)

Create React hooks that wrap the service layer and manage subscription lifecycle.

```typescript
// src/hooks/subscriptions/use-ws-subscription.ts
'use client';

import { useEffect, useState, useCallback } from 'react';
import { getWebSocketManager } from '@/services/ws-manager.service';

export const useWSSubscription = <T = any>(messageType: string, initialData?: T) => {
  const [data, setData] = useState<T | undefined>(initialData);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const manager = getWebSocketManager();

    // Set initial connection state
    setIsConnected(manager.isConnected());

    // Subscribe to message type
    const unsubscribe = manager.subscribe(messageType, (payload: T) => {
      setData(payload);
    });

    // Listen to connection events
    const handleOpen = () => setIsConnected(true);
    const handleClose = () => setIsConnected(false);

    manager.on('open', handleOpen);
    manager.on('close', handleClose);

    return () => {
      unsubscribe();
      manager.off('open', handleOpen);
      manager.off('close', handleClose);
    };
  }, [messageType]);

  return { data, isConnected };
};

// Example: Chat message subscription
export const useChatMessages = (conversationId: string) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const manager = getWebSocketManager();

    setIsConnected(manager.isConnected());

    // Subscribe to chat messages for this conversation
    const unsubscribe = manager.subscribe(`chat:${conversationId}`, (payload) => {
      setMessages((prev) => [...prev, payload]);
    });

    const handleOpen = () => setIsConnected(true);
    const handleClose = () => setIsConnected(false);

    manager.on('open', handleOpen);
    manager.on('close', handleClose);

    return () => {
      unsubscribe();
      manager.off('open', handleOpen);
      manager.off('close', handleClose);
    };
  }, [conversationId]);

  const sendMessage = useCallback(
    (content: string) => {
      const manager = getWebSocketManager();
      manager.send({
        type: 'chat:message',
        payload: { conversationId, content },
      });
    },
    [conversationId]
  );

  return { messages, isConnected, sendMessage };
};
```

### Step 3: The Component Layer

Components consume the hooks and render data without knowing WebSocket details.

```tsx
// src/components/chat/chat-messages.tsx
'use client';

import { useChatMessages } from '@/hooks/subscriptions/use-ws-subscription';
import { MessageBubble } from './message-bubble';

export interface ChatMessagesProps {
  conversationId: string;
}

export function ChatMessages({ conversationId }: ChatMessagesProps) {
  const { messages, isConnected, sendMessage } = useChatMessages(conversationId);

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="text-center">
          <div className="mb-2 h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-500" />
          <p className="text-sm text-gray-600">Connecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((message, idx) => (
        <MessageBubble key={idx} message={message} />
      ))}
    </div>
  );
}
```

### Step 4: Initialization in App Layout

Initialize the WebSocket manager at the application root.

```tsx
// src/app/(chat)/layout.tsx
'use client';

import { useEffect } from 'react';
import { initializeWebSocket } from '@/services/ws-manager.service';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001/ws';
    const manager = initializeWebSocket({
      url: wsUrl,
      reconnectAttempts: Infinity,
      reconnectInterval: 1000,
      heartbeatInterval: 30000,
    });

    manager.connect().catch(console.error);

    return () => {
      manager.disconnect();
    };
  }, []);

  return children;
}
```

---

## 4. Best Practices & Guardrails

1. **Never create multiple WebSocket connections:** Use a singleton pattern. Multiple connections will waste resources and cause message routing issues.
2. **Always implement heartbeat:** Prevent stale connections by sending periodic `ping` messages. Server should respond with `pong`.
3. **Handle reconnection transparently:** Clients should not need to know about reconnections. Queue messages while disconnected and flush on reconnect.
4. **Type safety is mandatory:** Use TypeScript interfaces for all message types. Consider Zod for runtime validation.
5. **Unsubscribe properly:** Always return cleanup functions from hooks to prevent memory leaks and duplicate subscriptions.
6. **Message queuing:** Queue outgoing messages while disconnected, flush them on reconnect.
7. **Granular subscriptions:** Create separate hooks for different message types (chat, notifications, typing indicators, etc.) rather than one monolithic hook.
8. **Connection state in UI:** Always display connection status to users. Show loading/reconnecting states during disconnections.
9. **Error handling:** Emit error events and allow components to react. Don't silently fail.
10. **Authentication:** Pass auth tokens in WebSocket URL or headers during connection handshake (handled in service layer).