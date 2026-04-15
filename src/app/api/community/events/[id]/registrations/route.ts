import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiNotFound } from '@/lib/api-error';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id: eventId } = await params;

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) return apiNotFound('Event');

    const registrations = await prisma.eventRegistration.findMany({
      where: { eventId },
      orderBy: { registeredAt: 'desc' },
    });

    return apiSuccess({
      data: registrations,
      count: registrations.length,
      maxParticipants: event.maxParticipants,
    });
  } catch (error) {
    return apiServerError(error);
  }
}
