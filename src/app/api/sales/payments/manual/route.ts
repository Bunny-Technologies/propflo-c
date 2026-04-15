import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const payment = await prisma.$transaction(async (tx) => {
      const p = await tx.payment.create({ data: { bookingId: body.bookingId, milestoneId: body.milestoneId, amount: BigInt(body.amount), method: body.method, status: 'SUCCESS', reference: body.reference, bankName: body.bankName, paymentDate: body.paymentDate ? new Date(body.paymentDate) : new Date(), remarks: body.remarks } });
      if (body.milestoneId) {
        const milestone = await tx.paymentMilestone.findUnique({ where: { id: body.milestoneId } });
        if (milestone) {
          const newPaid = BigInt(Number(milestone.paidAmount) + Number(body.amount));
          await tx.paymentMilestone.update({ where: { id: body.milestoneId }, data: { paidAmount: newPaid, status: newPaid >= milestone.amount ? 'PAID' : 'PARTIALLY_PAID' } });
        }
      }
      return p;
    });
    return apiSuccess(payment, 201);
  } catch (error) { return apiServerError(error); }
}
