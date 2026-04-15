import { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth-utils';
import { verifyCashPin, getCashSessionExpiry } from '@/lib/cash-auth';
import { apiSuccess, apiError, apiUnauthorized, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);

    const body = await request.json() as { pin?: string };
    if (!body.pin || typeof body.pin !== 'string') {
      return apiError('PIN is required');
    }

    const result = await verifyCashPin(payload.userId, body.pin);

    if (!result.success) {
      return apiError(result.error ?? 'PIN verification failed', 403);
    }

    return apiSuccess({
      success: true,
      permission: result.permission,
      expiresAt: getCashSessionExpiry().toISOString(),
    });
  } catch (error) {
    return apiServerError(error);
  }
}
