import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    const where = projectId ? { projectId } : {};

    const [totalTenants, activeTenants, totalLeases, activeLeases, expiredLeases, pendingInvoices, overdueInvoices] = await prisma.$transaction([
      prisma.tenant.count({ where }),
      prisma.tenant.count({ where: { ...where, isActive: true } }),
      prisma.lease.count({ where }),
      prisma.lease.count({ where: { ...where, status: 'ACTIVE' } }),
      prisma.lease.count({ where: { ...where, status: 'EXPIRED' } }),
      prisma.leaseInvoice.count({ where: { status: { in: ['GENERATED', 'SENT'] } } }),
      prisma.leaseInvoice.count({ where: { status: 'OVERDUE' } }),
    ]);

    return apiSuccess({
      totalTenants,
      activeTenants,
      totalLeases,
      activeLeases,
      expiredLeases,
      pendingInvoices,
      overdueInvoices,
    });
  } catch (error) { return apiServerError(error); }
}
