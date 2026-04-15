import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: amenityId } = await params;
    const body = await request.json();

    if (!body.residentId || !body.bookingDate || !body.startTime || !body.endTime) {
      return apiError('residentId, bookingDate, startTime and endTime are required');
    }

    const amenity = await prisma.amenity.findUnique({ where: { id: amenityId } });
    if (!amenity) return apiNotFound('Amenity');
    if (!amenity.isBookable) return apiError('This amenity is not bookable');

    const conflict = await prisma.facilityBooking.findUnique({
      where: {
        amenityId_bookingDate_startTime: {
          amenityId,
          bookingDate: new Date(body.bookingDate),
          startTime: body.startTime,
        },
      },
    });
    if (conflict) return apiError('This time slot is already booked');

    const booking = await prisma.facilityBooking.create({
      data: {
        amenityId,
        residentId: body.residentId,
        bookingDate: new Date(body.bookingDate),
        startTime: body.startTime,
        endTime: body.endTime,
        amount: amenity.bookingCharge,
        remarks: body.remarks,
      },
    });

    return apiSuccess(booking, 201);
  } catch (error) { return apiServerError(error); }
}
