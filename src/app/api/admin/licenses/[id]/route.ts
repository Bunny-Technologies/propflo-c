import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { apiSuccess, apiError, apiNotFound, apiForbidden, apiUnauthorized, apiServerError } from '@/lib/api-error';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);
    if (payload.role !== 'SUPER_ADMIN') return apiForbidden();

    const { id } = await params;

    const license = await prisma.licenseKey.findUnique({ where: { id } });
    if (!license) return apiNotFound('License');

    const body = await request.json() as Record<string, unknown>;
    const update: Record<string, unknown> = {};

    if (body.isActive !== undefined) {
      update.isActive = Boolean(body.isActive);
    }

    if (body.expiresAt !== undefined) {
      update.expiresAt = new Date(body.expiresAt as string);
    }

    if (body.machineId !== undefined) {
      update.machineId = body.machineId as string | null;
    }

    if (Object.keys(update).length === 0) {
      return apiError('No valid fields to update');
    }

    const updated = await prisma.licenseKey.update({
      where: { id },
      data: update,
      include: { org: { select: { id: true, name: true } } },
    });

    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);
    if (payload.role !== 'SUPER_ADMIN') return apiForbidden();

    const { id } = await params;

    const license = await prisma.licenseKey.findUnique({ where: { id } });
    if (!license) return apiNotFound('License');

    const updated = await prisma.licenseKey.update({
      where: { id },
      data: { isActive: false },
    });

    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}
