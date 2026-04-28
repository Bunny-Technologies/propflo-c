import { NextRequest } from 'next/server';
import { z } from 'zod';
import { verifyToken } from '@/lib/auth-utils';
import { verifyCashPin, getCashSessionExpiry } from '@/lib/cash-auth';
import { apiSuccess, apiError, apiUnauthorized, apiServerError } from '@/lib/api-error';

const verifyPinSchema = z.object({
  pin: z.string().regex(/^\d{4,6}$/, 'PIN must be 4-6 digits'),
});

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);

    const body = await request.json();
    const parsed = verifyPinSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }

    const result = await verifyCashPin(payload.userId, parsed.data.pin);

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
