import { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth-utils';

/**
 * Server-Sent Events endpoint for real-time updates.
 * Clients connect via EventSource and receive live notifications.
 */

type SSEClient = {
  controller: ReadableStreamDefaultController;
  userId: string;
  orgId: string;
};

const clients = new Map<string, SSEClient>();

export function broadcastToOrg(orgId: string, event: string, data: unknown) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const [, client] of clients) {
    if (client.orgId === orgId) {
      try { client.controller.enqueue(new TextEncoder().encode(payload)); } catch { /* client disconnected */ }
    }
  }
}

export function broadcastToUser(userId: string, event: string, data: unknown) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const [, client] of clients) {
    if (client.userId === userId) {
      try { client.controller.enqueue(new TextEncoder().encode(payload)); } catch { /* client disconnected */ }
    }
  }
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get('neev-token')?.value;
  if (!token) {
    return new Response('Unauthorized', { status: 401 });
  }

  let payload;
  try {
    payload = await verifyToken(token);
  } catch {
    return new Response('Invalid token', { status: 401 });
  }

  const clientId = `${payload.userId}-${Date.now()}`;

  const stream = new ReadableStream({
    start(controller) {
      clients.set(clientId, { controller, userId: payload.userId, orgId: payload.orgId });

      const hello = `event: connected\ndata: ${JSON.stringify({ clientId, timestamp: new Date().toISOString() })}\n\n`;
      controller.enqueue(new TextEncoder().encode(hello));

      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(new TextEncoder().encode(': heartbeat\n\n'));
        } catch {
          clearInterval(heartbeat);
          clients.delete(clientId);
        }
      }, 30000);

      request.signal.addEventListener('abort', () => {
        clearInterval(heartbeat);
        clients.delete(clientId);
        try { controller.close(); } catch { /* already closed */ }
      });
    },
    cancel() {
      clients.delete(clientId);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
