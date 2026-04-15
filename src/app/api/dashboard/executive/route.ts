import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');

    const projectWhere = orgId ? { orgId } : {};

    const [totalProjects, totalUnits, availableUnits, bookedUnits, soldUnits, totalLeads, totalBookings, totalResidents] = await prisma.$transaction([
      prisma.project.count({ where: projectWhere }),
      prisma.unit.count(),
      prisma.unit.count({ where: { status: 'AVAILABLE' } }),
      prisma.unit.count({ where: { status: 'BOOKED' } }),
      prisma.unit.count({ where: { status: 'SOLD' } }),
      prisma.lead.count(),
      prisma.booking.count(),
      prisma.resident.count({ where: { isActive: true } }),
    ]);

    return apiSuccess({
      totalProjects,
      totalUnits,
      availableUnits,
      bookedUnits,
      soldUnits,
      totalLeads,
      totalBookings,
      totalResidents,
      inventorySold: totalUnits > 0 ? Math.round(((bookedUnits + soldUnits) / totalUnits) * 100) : 0,
    });
  } catch (error) { return apiServerError(error); }
}
