import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    const where = projectId ? { projectId } : {};

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalResidents, activeResidents, todayVisitors, checkedInVisitors, activeNotices, activePolls, pendingBills, overdueBills] = await prisma.$transaction([
      prisma.resident.count({ where }),
      prisma.resident.count({ where: { ...where, isActive: true } }),
      prisma.visitorEntry.count({ where: { ...where, createdAt: { gte: today } } }),
      prisma.visitorEntry.count({ where: { ...where, status: 'CHECKED_IN' } }),
      prisma.notice.count({ where: { ...where, expiresAt: { gte: new Date() } } }),
      prisma.poll.count({ where: { ...where, isActive: true } }),
      prisma.maintenanceBill.count({ where: { ...where, status: { in: ['GENERATED', 'SENT'] } } }),
      prisma.maintenanceBill.count({ where: { ...where, status: 'OVERDUE' } }),
    ]);

    return apiSuccess({
      totalResidents,
      activeResidents,
      todayVisitors,
      checkedInVisitors,
      activeNotices,
      activePolls,
      pendingBills,
      overdueBills,
    });
  } catch (error) { return apiServerError(error); }
}
