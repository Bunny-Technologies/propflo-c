import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const bill = await prisma.maintenanceBill.findUnique({
      where: { id },
      include: { resident: { select: { name: true, phone: true, unit: { select: { unitNumber: true, tower: { select: { name: true } } } } } } },
    });
    if (!bill) return apiNotFound('Maintenance bill');
    return apiSuccess(bill);
  } catch (error) { return apiServerError(error); }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (body.status === 'PAID') {
      body.paidAt = new Date();
      if (body.paidAmount === undefined) {
        const existing = await prisma.maintenanceBill.findUnique({ where: { id } });
        if (existing) body.paidAmount = existing.totalAmount;
      }
    }

    const bill = await prisma.maintenanceBill.update({ where: { id }, data: body });
    return apiSuccess(bill);
  } catch (error) { return apiServerError(error); }
}
