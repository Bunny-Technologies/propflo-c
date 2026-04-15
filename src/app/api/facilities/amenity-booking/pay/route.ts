import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError, apiNotFound } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, paymentId } = body;

    if (!bookingId) return apiError('bookingId is required');

    const booking = await prisma.facilityBooking.findUnique({ where: { id: bookingId } });
    if (!booking) return apiNotFound('Facility booking');

    const updated = await prisma.facilityBooking.update({
      where: { id: bookingId },
      data: {
        isPaid: true,
        paymentId: paymentId || null,
        paymentStatus: 'PAID',
      },
    });

    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}
