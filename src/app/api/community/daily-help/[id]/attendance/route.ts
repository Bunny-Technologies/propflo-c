import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const helper = await prisma.dailyHelp.findUnique({ where: { id } });
    if (!helper) return apiNotFound('Daily help worker');

    if (!body.date) return apiError('date is required');

    const attendance = await prisma.dailyHelpAttendance.upsert({
      where: { dailyHelpId_date: { dailyHelpId: id, date: new Date(body.date) } },
      update: {
        checkIn: body.checkIn ? new Date(body.checkIn) : undefined,
        checkOut: body.checkOut ? new Date(body.checkOut) : undefined,
        isOnLeave: body.isOnLeave ?? false,
        markedById: body.markedById,
      },
      create: {
        dailyHelpId: id,
        date: new Date(body.date),
        checkIn: body.checkIn ? new Date(body.checkIn) : null,
        checkOut: body.checkOut ? new Date(body.checkOut) : null,
        isOnLeave: body.isOnLeave ?? false,
        markedById: body.markedById,
      },
    });

    return apiSuccess(attendance, 201);
  } catch (error) { return apiServerError(error); }
}
