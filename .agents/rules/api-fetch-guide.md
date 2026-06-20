---
trigger: manual
---

# API Fetching & Data Management Guide

This document defines the standard operating procedure for fetching, mutating, and managing asynchronous data in our Next.js application. We utilize a strict layered architecture and **TanStack Query** for client-side state management.

## 1. Core Philosophy: The Layered Architecture

To maintain a clean, testable, and scalable codebase, data fetching is strictly divided into three distinct layers. UI components must **never** know how data is fetched; they should only know how to ask for it.

1.  **Service Layer (`src/services/`)**: Pure, asynchronous functions that make HTTP requests (using `fetch`, `axios`, or Supabase client). They handle raw data and throw errors.
2.  **Hook Layer (`src/hooks/`)**: TanStack Query wrappers (`useQuery`, `useMutation`). They manage caching, background updates, retries, and cache invalidation.
3.  **Component Layer (`src/components/` & `src/app/`)**: Consumes data. 
    * *Client Components* consume the **Hook Layer**.
    * *Server Components* consume the **Service Layer** directly.

---

## 2. Next.js App Router Rules

The introduction of the App Router dictates how we fetch data based on the rendering environment.

### 🟢 Server Components (Default)
When fetching data inside a Server Component (e.g., `page.tsx` or `layout.tsx` without `'use client'`), **do not use TanStack Query hooks**. Await the Service function directly.

```tsx
// app/users/[id]/page.tsx
import { fetchUserById } from '@/services/user.service';
import { UserProfile } from '@/components/user-profile';

export default async function UserPage({ params }: { params: { id: string } }) {
  // Direct service call on the server
  const user = await fetchUserById(params.id); 

  return <UserProfile initialData={user} />;
}
```

### 🔵 Client Components (`'use client'`)
When fetching or mutating data on the client (e.g., after user interaction, or polling), **you must use a TanStack Query hook**. Never call a service function directly inside a `useEffect` or an event handler without a hook wrapper.

---

## 3. Implementation Step-by-Step

### Step 1: The Service Layer (`services/`)
Services are responsible for URL construction, headers, payloads, and throwing meaningful errors.

```typescript
// src/services/todo.service.ts
import { Todo } from '@/types/todo';

export const getTodos = async (): Promise<Todo[]> => {
  const response = await fetch('/api/todos');
  if (!response.ok) {
    throw new Error(`Failed to fetch todos: ${response.statusText}`);
  }
  return response.json();
};

export const createTodo = async (title: string): Promise<Todo> => {
  const response = await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  if (!response.ok) throw new Error('Failed to create todo');
  return response.json();
};
```

### Step 2: The Hook Layer (`hooks/`)
Hooks bridge the Service Layer and TanStack Query. They encapsulate Query Keys to prevent typos and standardize cache invalidation.

**Query Hook (Fetching Data):**
```typescript
// src/hooks/queries/use-todos-query.ts
import { useQuery } from '@tanstack/react-query';
import { getTodos } from '@/services/todo.service';

// Standardize query keys centrally if the app grows
export const TODO_KEYS = {
  all: ['todos'] as const,
  lists: () => [...TODO_KEYS.all, 'list'] as const,
};

export const useTodosQuery = () => {
  return useQuery({
    queryKey: TODO_KEYS.lists(),
    queryFn: getTodos,
  });
};
```

**Mutation Hook (Modifying Data):**
```typescript
// src/hooks/mutations/use-create-todo-mutation.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTodo } from '@/services/todo.service';
import { TODO_KEYS } from '../queries/use-todos-query';

export const useCreateTodoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (title: string) => createTodo(title),
    onSuccess: () => {
      // Invalidate the cache to trigger an automatic refetch
      queryClient.invalidateQueries({ queryKey: TODO_KEYS.lists() });
    },
  });
};
```

### Step 3: The Component Layer (UI Consumption)
The component simply calls the hook and handles the declarative states (`isLoading`, `isError`, `isPending`).

```tsx
// src/components/todo-list.tsx
'use client';

import { useState } from 'react';
import { useTodosQuery } from '@/hooks/queries/use-todos-query';
import { useCreateTodoMutation } from '@/hooks/mutations/use-create-todo-mutation';

export function TodoList() {
  const [newTitle, setNewTitle] = useState('');
  
  // Clean hook consumption
  const { data: todos, isLoading, isError } = useTodosQuery();
  const createTodo = useCreateTodoMutation();

  const handleAdd = () => {
    if (!newTitle) return;
    createTodo.mutate(newTitle, {
      onSuccess: () => setNewTitle(''),
    });
  };

  if (isLoading) return <div>Loading tasks...</div>;
  if (isError) return <div>Failed to load tasks.</div>;

  return (
    <div>
      <ul>
        {todos?.map((todo) => (
          <li key={todo.id}>{todo.title}</li>
        ))}
      </ul>
      
      <div className="mt-4 flex gap-2">
        <input 
          value={newTitle} 
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="New task..."
          className="border p-2"
        />
        <button 
          onClick={handleAdd} 
          disabled={createTodo.isPending}
          className="bg-blue-500 text-white p-2"
        >
          {createTodo.isPending ? 'Adding...' : 'Add Task'}
        </button>
      </div>
    </div>
  );
}
```

## 4. Best Practices & Guardrails

1. **Never mutate data outside a `useMutation`:** If an action changes database state (POST, PUT, DELETE), it must be wrapped in `useMutation`. This ensures you have access to `onSuccess` for cache invalidation.
2. **Type Safety is Mandatory:** Ensure all Service functions return strongly-typed Promises (e.g., `Promise<User>`). You can couple this with **Zod** schemas in the service layer to validate API payloads before they reach the UI.
3. **Keep Hooks Granular:** Do not create a massive `useUser()` hook that returns 5 different queries and mutations. Separate them into `useUserQuery`, `useUpdateUserMutation`, etc.
4. **Colocate Query Keys:** Define query keys directly inside the query hook file (or a dedicated `keys.ts` file for large domains) to prevent orphaned or misspelled cache keys during invalidation.

*** Markdown ini bisa langsung Anda simpan sebagai `api-fetch-guide.md`. Panduan ini sudah mendetailkan interaksi spesifik antara *Server Components* (yang langsung memanggil *services*) dan *Client Components* (yang diwajibkan melewati *hooks*).