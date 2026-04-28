import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const cancelBookingSchema = z.object({
  reason: z.string().min(1, 'Cancellation reason is required'),
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = cancelBookingSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }

    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) return apiError('Booking not found', 404);
    if (booking.status === 'CANCELLED') return apiError('Booking is already cancelled');

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.booking.update({ where: { id }, data: { status: 'CANCELLED', cancelReason: parsed.data.reason, cancelledAt: new Date() } });
      await tx.unit.update({ where: { id: booking.unitId }, data: { status: 'AVAILABLE' } });
      return updated;
    });

    return apiSuccess(result);
  } catch (error) { return apiServerError(error); }
}
