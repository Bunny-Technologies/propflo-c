import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const result = await prisma.$transaction(async (tx) => {
      const lease = await tx.lease.update({ where: { id }, data: { status: 'TERMINATED', terminationDate: new Date(), terminationReason: body.reason } });
      await tx.unit.update({ where: { id: lease.unitId }, data: { status: 'AVAILABLE' } });
      return lease;
    });
    return apiSuccess(result);
  } catch (error) { return apiServerError(error); }
}
