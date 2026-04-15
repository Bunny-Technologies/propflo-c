import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    const towerWhere = projectId ? { tower: { projectId } } : {};
    const projectWhere = projectId ? { projectId } : {};

    const [totalUnits, available, booked, sold, totalLeads, totalBookings] = await prisma.$transaction([
      prisma.unit.count({ where: towerWhere }),
      prisma.unit.count({ where: { status: 'AVAILABLE', ...towerWhere } }),
      prisma.unit.count({ where: { status: 'BOOKED', ...towerWhere } }),
      prisma.unit.count({ where: { status: 'SOLD', ...towerWhere } }),
      prisma.lead.count({ where: projectWhere }),
      prisma.booking.count({ where: projectWhere }),
    ]);

    return apiSuccess({
      totalUnits,
      available,
      booked,
      sold,
      totalLeads,
      totalBookings,
    });
  } catch (error) {
    return apiServerError(error);
  }
}
