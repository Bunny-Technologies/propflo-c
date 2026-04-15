import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiError, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const po = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        vendor: true,
        items: true,
        createdBy: { select: { name: true } },
        approvedBy: { select: { name: true } },
        grns: { include: { items: true } },
        invoices: true,
      },
    });
    if (!po) return apiNotFound('Purchase order');
    return apiSuccess(po);
  } catch (error) { return apiServerError(error); }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const allowedFields: Record<string, boolean> = {
      status: true,
      totalAmount: true,
      gstAmount: true,
      grandTotal: true,
      advancePaid: true,
      advancePercent: true,
      deliveryDate: true,
      paymentTerms: true,
      remarks: true,
    };

    const data: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(body)) {
      if (!allowedFields[key]) continue;

      if (['totalAmount', 'gstAmount', 'grandTotal', 'advancePaid'].includes(key)) {
        data[key] = BigInt(value as string | number);
      } else if (key === 'advancePercent') {
        const pct = Number(value);
        if (isNaN(pct) || pct < 0 || pct > 100) {
          return apiError('advancePercent must be between 0 and 100');
        }
        data[key] = pct;
      } else if (key === 'deliveryDate' && value) {
        data[key] = new Date(value as string);
      } else {
        data[key] = value;
      }
    }

    const po = await prisma.purchaseOrder.update({ where: { id }, data });
    return apiSuccess(po);
  } catch (error) { return apiServerError(error); }
}
