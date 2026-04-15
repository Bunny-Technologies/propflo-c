import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError, apiNotFound } from '@/lib/api-error';

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const { id: eventId } = await params;
    const body = await request.json();
    const { residentId } = body;

    if (!residentId) return apiError('residentId is required');

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { registrations: true } } },
    });

    if (!event) return apiNotFound('Event');

    if (event.maxParticipants && event._count.registrations >= event.maxParticipants) {
      return apiError('Event is at maximum capacity');
    }

    const existing = await prisma.eventRegistration.findUnique({
      where: { eventId_residentId: { eventId, residentId } },
    });

    if (existing) return apiError('Already registered for this event');

    const paymentStatus = Number(event.fee) > 0 ? 'PENDING' : 'FREE';

    const registration = await prisma.eventRegistration.create({
      data: { eventId, residentId, paymentStatus },
    });

    return apiSuccess(registration, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
