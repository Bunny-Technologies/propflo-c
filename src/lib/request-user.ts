import { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth-utils';

/**
 * Actor user id from JSON body or `neev-token` cookie.
 * Use when clients may render before Zustand has populated `user.id`.
 */
export async function resolveActorUserId(
  request: NextRequest,
  bodyUserId?: string | null,
): Promise<string | null> {
  if (bodyUserId && String(bodyUserId).length > 0) return String(bodyUserId);
  const token = request.cookies.get('neev-token')?.value;
  if (!token) return null;
  try {
    const payload = await verifyToken(token);
    return payload.userId;
  } catch {
    return null;
  }
}
