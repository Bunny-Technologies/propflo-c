import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!body.approvedById) return apiError('approvedById is required');

    const po = await prisma.purchaseOrder.findUnique({ where: { id } });
    if (!po) return apiNotFound('Purchase order');
    if (po.status !== 'PENDING_APPROVAL') {
      return apiError(`Cannot approve PO with status ${po.status}`);
    }

    const updated = await prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedById: body.approvedById,
        approvedAt: new Date(),
      },
    });

    return apiSuccess(updated);
  } catch (error) { return apiServerError(error); }
}
