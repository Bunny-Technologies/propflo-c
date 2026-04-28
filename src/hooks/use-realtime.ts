'use client';

import { useEffect, useRef, useCallback } from 'react';

type EventHandler = (data: unknown) => void;

const listeners = new Map<string, Set<EventHandler>>();
let eventSource: EventSource | null = null;
let retryCount = 0;
const MAX_RETRIES = 5;

function connect() {
  if (eventSource?.readyState === EventSource.OPEN) return;

  eventSource = new EventSource('/api/events');

  eventSource.onopen = () => {
    retryCount = 0;
  };

  eventSource.onerror = () => {
    eventSource?.close();
    eventSource = null;
    if (retryCount < MAX_RETRIES) {
      retryCount++;
      setTimeout(connect, Math.min(1000 * Math.pow(2, retryCount), 30000));
    }
  };

  eventSource.addEventListener('connected', () => {});

  for (const [event] of listeners) {
    eventSource.addEventListener(event, (e: MessageEvent) => {
      const handlers = listeners.get(event);
      if (!handlers) return;
      try {
        const data = JSON.parse(e.data);
        for (const handler of handlers) handler(data);
      } catch { /* ignore parse errors */ }
    });
  }
}

function subscribe(event: string, handler: EventHandler) {
  if (!listeners.has(event)) {
    listeners.set(event, new Set());
    if (eventSource?.readyState === EventSource.OPEN) {
      eventSource.addEventListener(event, (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          const handlers = listeners.get(event);
          if (handlers) for (const h of handlers) h(data);
        } catch { /* ignore */ }
      });
    }
  }
  listeners.get(event)!.add(handler);
  connect();
}

function unsubscribe(event: string, handler: EventHandler) {
  const handlers = listeners.get(event);
  if (handlers) {
    handlers.delete(handler);
    if (handlers.size === 0) listeners.delete(event);
  }
  if (listeners.size === 0) {
    eventSource?.close();
    eventSource = null;
  }
}

/**
 * Subscribe to real-time server-sent events.
 * Usage: useRealtime('ticket_updated', (data) => { refetch(); });
 */
export function useRealtime(event: string, handler: EventHandler) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  const stableHandler = useCallback((data: unknown) => {
    handlerRef.current(data);
  }, []);

  useEffect(() => {
    subscribe(event, stableHandler);
    return () => unsubscribe(event, stableHandler);
  }, [event, stableHandler]);
}
