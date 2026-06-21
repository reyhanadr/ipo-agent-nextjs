import { expect, test, describe } from "bun:test";
import { parseSSELines, JobStreamEvent } from "./parseSSE";

describe("parseSSELines", () => {
  test("should successfully parse a single complete SSE event", () => {
    const chunk = 'data: {"job_id":"123","status":"RUNNING","progress":50,"stage":"PARSE","error":null}\n';
    const buffer = { value: "" };
    
    const events = parseSSELines(chunk, buffer);
    
    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      job_id: "123",
      status: "RUNNING",
      progress: 50,
      stage: "PARSE",
      error: null,
    });
    expect(buffer.value).toBe("");
  });

  test("should successfully parse multiple complete SSE events", () => {
    const chunk = 
      'data: {"job_id":"123","status":"RUNNING","progress":30,"stage":"PARSE","error":null}\n' +
      'data: {"job_id":"123","status":"RUNNING","progress":60,"stage":"EXTRACT_PROFILE","error":null}\n';
    const buffer = { value: "" };
    
    const events = parseSSELines(chunk, buffer);
    
    expect(events).toHaveLength(2);
    expect(events[0].progress).toBe(30);
    expect(events[1].progress).toBe(60);
    expect(events[1].stage).toBe("EXTRACT_PROFILE");
    expect(buffer.value).toBe("");
  });

  test("should handle split/partial chunks correctly", () => {
    const chunk1 = 'data: {"job_id":"123","status":"RUNNING",';
    const chunk2 = '"progress":80,"stage":"EXTRACT_IPO"}\n';
    const buffer = { value: "" };
    
    const events1 = parseSSELines(chunk1, buffer);
    expect(events1).toHaveLength(0);
    expect(buffer.value).toBe('data: {"job_id":"123","status":"RUNNING",');
    
    const events2 = parseSSELines(chunk2, buffer);
    expect(events2).toHaveLength(1);
    expect(events2[0]).toEqual({
      job_id: "123",
      status: "RUNNING",
      progress: 80,
      stage: "EXTRACT_IPO",
    } as any);
    expect(buffer.value).toBe("");
  });

  test("should ignore comments, heartbeats, and empty lines", () => {
    const chunk = '\n: heartbeat\n\ndata: {"job_id":"123","status":"COMPLETED","progress":100}\n\n';
    const buffer = { value: "" };
    
    const events = parseSSELines(chunk, buffer);
    expect(events).toHaveLength(1);
    expect(events[0].status).toBe("COMPLETED");
    expect(buffer.value).toBe("");
  });
});

describe("parseDashboardSSELines", () => {
  test("should parse mock server style envelopes (custom JSON wrapper)", () => {
    const chunk = 'data: {"event_type":"stats","data":{"total_documents":3,"done_count":2}}\n\n';
    const buffer = { value: "" };
    
    const events = require("./parseSSE").parseDashboardSSELines(chunk, buffer);
    
    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      event_type: "stats",
      data: {
        total_documents: 3,
        done_count: 2,
      },
    });
    expect(buffer.value).toBe("");
  });

  test("should parse standard SSE format for stats", () => {
    const chunk = 'event: stats\ndata: {"total_documents":5,"done_count":4}\n\n';
    const buffer = { value: "" };
    
    const events = require("./parseSSE").parseDashboardSSELines(chunk, buffer);
    
    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      event_type: "stats",
      data: {
        total_documents: 5,
        done_count: 4,
      },
    });
    expect(buffer.value).toBe("");
  });

  test("should parse standard SSE format for activity events", () => {
    const chunk = 'event: job_completed\ndata: {"job_id":"abc","event_type":"JOB_COMPLETED","filename":"test.pdf"}\n\n';
    const buffer = { value: "" };
    
    const events = require("./parseSSE").parseDashboardSSELines(chunk, buffer);
    
    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      event_type: "job_completed",
      data: {
        job_id: "abc",
        event_type: "JOB_COMPLETED",
        filename: "test.pdf",
      },
    });
    expect(buffer.value).toBe("");
  });

  test("should fallback to event_type inside parsed JSON if SSE event header is missing", () => {
    const chunk = 'data: {"job_id":"abc","event_type":"JOB_COMPLETED","filename":"test.pdf"}\n\n';
    const buffer = { value: "" };
    
    const events = require("./parseSSE").parseDashboardSSELines(chunk, buffer);
    
    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      event_type: "job_completed",
      data: {
        job_id: "abc",
        event_type: "JOB_COMPLETED",
        filename: "test.pdf",
      },
    });
    expect(buffer.value).toBe("");
  });
});
