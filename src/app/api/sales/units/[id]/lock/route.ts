import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const unit = await prisma.unit.findUnique({ where: { id } });
    if (!unit) return apiError('Unit not found', 404);
    if (unit.status !== 'AVAILABLE') return apiError('Unit is not available for locking');

    const lock = await prisma.$transaction(async (tx) => {
      await tx.unit.update({ where: { id }, data: { status: 'BLOCKED' } });
      return tx.unitLock.create({
        data: { unitId: id, lockedById: body.lockedById, expiresAt: new Date(Date.now() + 15 * 60 * 1000), reason: body.reason },
      });
    });
    return apiSuccess(lock, 201);
  } catch (error) { return apiServerError(error); }
}
