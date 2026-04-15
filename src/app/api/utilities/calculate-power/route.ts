import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tenantId, projectId, month, year } = body;

    if (!tenantId || !projectId || !month || !year) {
      return apiError('tenantId, projectId, month and year are required');
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const tenantMeters = await prisma.utilityMeter.findMany({
      where: { projectId, tenantId },
      include: {
        readings: {
          where: {
            readingDate: { gte: startDate, lte: endDate },
          },
          orderBy: { readingDate: 'desc' },
          take: 1,
        },
      },
    });

    const commonMeters = await prisma.utilityMeter.findMany({
      where: { projectId, meterType: 'COMMON_AREA' },
      include: {
        readings: {
          where: {
            readingDate: { gte: startDate, lte: endDate },
          },
          orderBy: { readingDate: 'desc' },
          take: 1,
        },
      },
    });

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        leases: {
          where: { status: 'ACTIVE' },
          include: { unit: { select: { superArea: true, carpetArea: true } } },
          take: 1,
        },
      },
    });

    if (!tenant) return apiError('Tenant not found');

    const tenantSqft = tenant.leases[0]?.unit?.superArea ?? tenant.leases[0]?.unit?.carpetArea ?? 0;

    const allUnitsInProject = await prisma.unit.findMany({
      where: {
        tower: { projectId },
        status: { in: ['LEASED', 'OCCUPIED'] },
      },
      select: { superArea: true, carpetArea: true },
    });
    const totalSqft = allUnitsInProject.reduce((sum, u) => sum + (u.superArea ?? u.carpetArea ?? 0), 0);

    let ownPower = BigInt(0);
    let dgPower = BigInt(0);
    let water = BigInt(0);

    for (const meter of tenantMeters) {
      const reading = meter.readings[0];
      if (!reading) continue;

      const amount = BigInt(Math.round(reading.consumption * Number(meter.ratePerUnit)));

      switch (meter.meterType) {
        case 'OWN_CONSUMPTION':
          ownPower += amount;
          break;
        case 'DG_BACKUP':
          dgPower += amount;
          break;
        case 'WATER':
          water += amount;
          break;
      }
    }

    let commonPower = BigInt(0);
    if (totalSqft > 0 && tenantSqft > 0) {
      const shareRatio = tenantSqft / totalSqft;
      for (const meter of commonMeters) {
        const reading = meter.readings[0];
        if (!reading) continue;
        const totalCommonCost = BigInt(Math.round(reading.consumption * Number(meter.ratePerUnit)));
        commonPower += BigInt(Math.round(Number(totalCommonCost) * shareRatio));
      }
    }

    const total = ownPower + commonPower + dgPower + water;

    return apiSuccess({
      tenantId,
      projectId,
      month,
      year,
      tenantSqft,
      totalSqft,
      breakdown: {
        ownPower: ownPower.toString(),
        commonPower: commonPower.toString(),
        dgPower: dgPower.toString(),
        water: water.toString(),
        total: total.toString(),
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
