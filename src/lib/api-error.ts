import { NextResponse } from 'next/server';

function serializeBigInt(data: unknown): unknown {
  if (data === null || data === undefined) return data;
  if (typeof data === 'bigint') return data.toString();
  if (Array.isArray(data)) return data.map(serializeBigInt);
  if (typeof data === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      result[key] = serializeBigInt(value);
    }
    return result;
  }
  return data;
}

export function apiSuccess(data: unknown, status = 200) {
  return NextResponse.json(serializeBigInt(data), { status });
}

export function apiError(message: string, status = 400, details?: Record<string, string[]>) {
  const body: Record<string, unknown> = { error: message };
  if (details) body.details = details;
  return NextResponse.json(body, { status });
}

export function apiNotFound(entity = 'Resource') {
  return NextResponse.json({ error: `${entity} not found` }, { status: 404 });
}

export function apiUnauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export function apiForbidden() {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

export function apiServerError(error: unknown) {
  console.error(error);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
