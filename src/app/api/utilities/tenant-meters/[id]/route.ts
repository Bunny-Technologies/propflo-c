import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const meter = await prisma.utilityMeter.findUnique({
      where: { id },
      include: {
        readings: {
          orderBy: { readingDate: 'desc' },
          take: 50,
        },
      },
    });
    if (!meter) return apiNotFound('Meter');
    return apiSuccess(meter);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const existing = await prisma.utilityMeter.findUnique({ where: { id } });
    if (!existing) return apiNotFound('Meter');

    const body = await request.json();
    const data: Record<string, unknown> = {};
    if (body.meterNumber !== undefined) data.meterNumber = body.meterNumber;
    if (body.meterType !== undefined) data.meterType = body.meterType;
    if (body.location !== undefined) data.location = body.location;
    if (body.unitId !== undefined) data.unitId = body.unitId;
    if (body.tenantId !== undefined) data.tenantId = body.tenantId;
    if (body.ratePerUnit !== undefined) data.ratePerUnit = BigInt(body.ratePerUnit);

    const updated = await prisma.utilityMeter.update({ where: { id }, data });
    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const meter = await prisma.utilityMeter.findUnique({ where: { id } });
    if (!meter) return apiNotFound('Meter');

    const body = await request.json();
    const { readingDate, currentReading } = body;

    if (!readingDate || currentReading === undefined) {
      return apiError('readingDate and currentReading are required');
    }

    const lastReading = await prisma.meterReading.findFirst({
      where: { meterId: id },
      orderBy: { readingDate: 'desc' },
    });

    const previousReading = lastReading ? lastReading.currentReading : 0;
    const consumption = currentReading - previousReading;

    if (consumption < 0) {
      return apiError('Current reading cannot be less than previous reading');
    }

    const unitLabel =
      meter.meterType === 'WATER' ? 'kL' :
      meter.meterType === 'DG_BACKUP' ? 'kWh' : 'kWh';

    const reading = await prisma.meterReading.create({
      data: {
        meterId: id,
        readingDate: new Date(readingDate),
        previousReading,
        currentReading,
        consumption,
        unit: unitLabel,
      },
    });

    return apiSuccess(reading, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
