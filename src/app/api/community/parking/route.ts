import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return apiError('projectId is required');
    }

    const [slots, vehicles] = await prisma.$transaction([
      prisma.parkingSlot.findMany({
        where: { projectId },
        orderBy: { slotNumber: 'asc' },
      }),
      prisma.vehicle.findMany({
        where: { resident: { projectId } },
        include: {
          resident: {
            select: {
              id: true,
              name: true,
              phone: true,
              unit: { select: { unitNumber: true, tower: { select: { name: true } } } },
            },
          },
        },
        orderBy: { number: 'asc' },
      }),
    ]);

    const slotMap = new Map(
      vehicles
        .filter((v) => v.parkingSlot)
        .map((v) => [v.parkingSlot!, v])
    );

    const enrichedSlots = slots.map((slot) => ({
      ...slot,
      vehicle: slotMap.get(slot.slotNumber) ?? null,
    }));

    return apiSuccess({ slots: enrichedSlots, vehicles });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { residentId, type, numberPlate, make, model, slotNumber, projectId } = body;

    if (!residentId || !type || !numberPlate || !projectId) {
      return apiError('residentId, type, numberPlate, and projectId are required');
    }

    const validTypes = ['TWO_WHEELER', 'FOUR_WHEELER', 'EV'];
    if (!validTypes.includes(type)) {
      return apiError('type must be TWO_WHEELER, FOUR_WHEELER, or EV');
    }

    const result = await prisma.$transaction(async (tx) => {
      const vehicle = await tx.vehicle.create({
        data: {
          residentId,
          type,
          number: numberPlate,
          make: make || null,
          parkingSlot: slotNumber || null,
          rfidTag: null,
        },
      });

      if (slotNumber) {
        await tx.parkingSlot.updateMany({
          where: { projectId, slotNumber },
          data: { isAllocated: true, allocatedTo: residentId },
        });
      }

      return vehicle;
    });

    return apiSuccess(result, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
