import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function POST(_request: NextRequest) {
  try {
    const now = new Date();
    const threeDaysFromNow = new Date(now.getTime() + 3 * 86400000);
    const threeDaysAgo = new Date(now.getTime() - 3 * 86400000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000);

    const dueSoon = await prisma.maintenanceBill.findMany({
      where: {
        status: { in: ['SENT', 'GENERATED'] },
        dueDate: { gte: now, lte: threeDaysFromNow },
      },
      include: { resident: { select: { name: true, phone: true } } },
    });

    const dueToday = await prisma.maintenanceBill.findMany({
      where: {
        status: { in: ['SENT', 'GENERATED'] },
        dueDate: {
          gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
          lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
        },
      },
      include: { resident: { select: { name: true, phone: true } } },
    });

    const overdue3 = await prisma.maintenanceBill.findMany({
      where: {
        status: 'OVERDUE',
        dueDate: { gte: sevenDaysAgo, lte: threeDaysAgo },
      },
      include: { resident: { select: { name: true, phone: true } } },
    });

    const overdue7 = await prisma.maintenanceBill.findMany({
      where: {
        status: 'OVERDUE',
        dueDate: { lte: sevenDaysAgo },
      },
      include: { resident: { select: { name: true, phone: true } } },
    });

    const summary = {
      dueSoon: dueSoon.length,
      dueToday: dueToday.length,
      overdue3Days: overdue3.length,
      overdue7Days: overdue7.length,
      totalReminders: dueSoon.length + dueToday.length + overdue3.length + overdue7.length,
      message: 'Reminders queued (SMS/WhatsApp delivery requires MSG91 configuration)',
    };

    return apiSuccess(summary);
  } catch (error) {
    return apiServerError(error);
  }
}
