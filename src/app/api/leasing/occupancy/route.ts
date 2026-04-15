import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) return apiError('projectId is required');

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { totalLeasableArea: true, totalUnits: true },
    });

    const activeLeases = await prisma.lease.findMany({
      where: { projectId, status: 'ACTIVE' },
      include: {
        unit: { select: { unitNumber: true, superArea: true, carpetArea: true } },
        tenant: { select: { companyName: true } },
      },
    });

    const totalLeasable = project?.totalLeasableArea || 0;
    const occupiedArea = activeLeases.reduce(
      (sum, l) => sum + (l.unit.superArea || l.unit.carpetArea || 0),
      0
    );
    const occupancyRate = totalLeasable > 0 ? Math.round((occupiedArea / totalLeasable) * 1000) / 10 : 0;

    const vacantUnits = await prisma.unit.findMany({
      where: {
        tower: { projectId },
        status: 'AVAILABLE',
      },
      select: { id: true, unitNumber: true, superArea: true, carpetArea: true },
    });

    const monthlyRevenue = activeLeases.reduce((s, l) => s + Number(l.monthlyRent) + Number(l.camCharge), 0);
    const revenuePerSqft = occupiedArea > 0 ? Math.round(monthlyRevenue / occupiedArea) : 0;

    return apiSuccess({
      totalLeasableArea: totalLeasable,
      occupiedArea,
      vacantArea: totalLeasable - occupiedArea,
      occupancyRate,
      totalUnits: project?.totalUnits || 0,
      occupiedUnits: activeLeases.length,
      vacantUnits: vacantUnits.length,
      monthlyRevenue,
      revenuePerSqft,
      activeLeases: activeLeases.map((l) => ({
        tenantName: l.tenant.companyName,
        unitNumber: l.unit.unitNumber,
        area: l.unit.superArea || l.unit.carpetArea,
        rent: Number(l.monthlyRent),
      })),
      vacantUnitList: vacantUnits.map((u) => ({
        unitNumber: u.unitNumber,
        area: u.superArea || u.carpetArea,
      })),
    });
  } catch (error) {
    return apiServerError(error);
  }
}
