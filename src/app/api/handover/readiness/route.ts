import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    if (!projectId) return apiError('projectId is required');

    const checklists = await prisma.handoverChecklist.findMany({
      where: { projectId },
      include: { items: true },
    });

    if (checklists.length === 0) {
      return apiSuccess({
        units: [],
        summary: { ready: 0, pendingSnags: 0, pendingPayment: 0, total: 0 },
      });
    }

    const unitIds = checklists.map((c) => c.unitId);

    const [snags, bookings] = await prisma.$transaction([
      prisma.snag.findMany({
        where: { projectId, unitId: { in: unitIds } },
        select: { unitId: true, status: true },
      }),
      prisma.booking.findMany({
        where: {
          projectId,
          unitId: { in: unitIds },
          status: { notIn: ['CANCELLED', 'REFUND_INITIATED', 'REFUND_COMPLETED'] },
        },
        include: {
          milestones: { select: { amount: true, paidAmount: true } },
          unit: { select: { unitNumber: true, tower: { select: { name: true } } } },
        },
      }),
    ]);

    const snagsByUnit = new Map<string, { total: number; closed: number }>();
    for (const s of snags) {
      if (!s.unitId) continue;
      const entry = snagsByUnit.get(s.unitId) ?? { total: 0, closed: 0 };
      entry.total++;
      if (['RECTIFIED', 'VERIFIED', 'CLOSED'].includes(s.status)) entry.closed++;
      snagsByUnit.set(s.unitId, entry);
    }

    const bookingByUnit = new Map(bookings.map((b) => [b.unitId, b]));

    const units = checklists.map((checklist) => {
      const totalItems = checklist.items.length;
      const completedItems = checklist.items.filter(
        (i) => i.status !== 'NOT_CHECKED' && i.status !== 'FAILED',
      ).length;
      const checklistScore = totalItems > 0 ? completedItems / totalItems : 0;

      const snagData = snagsByUnit.get(checklist.unitId) ?? { total: 0, closed: 0 };
      const snagScore = snagData.total > 0 ? snagData.closed / snagData.total : 1;

      const booking = bookingByUnit.get(checklist.unitId);
      let paymentScore = 0;
      if (booking && booking.milestones.length > 0) {
        const totalAmt = booking.milestones.reduce((s, m) => s + Number(m.amount), 0);
        const paidAmt = booking.milestones.reduce((s, m) => s + Number(m.paidAmount), 0);
        paymentScore = totalAmt > 0 ? paidAmt / totalAmt : 0;
      }

      const readiness = Math.round(
        (checklistScore * 0.3 + snagScore * 0.3 + paymentScore * 0.4) * 100,
      );

      return {
        unitId: checklist.unitId,
        unitNumber: booking?.unit?.unitNumber ?? checklist.unitId,
        towerName: booking?.unit?.tower?.name ?? null,
        checklistId: checklist.id,
        checklistScore: Math.round(checklistScore * 100),
        snagScore: Math.round(snagScore * 100),
        paymentScore: Math.round(paymentScore * 100),
        readiness,
        totalChecklistItems: totalItems,
        completedChecklistItems: completedItems,
        totalSnags: snagData.total,
        closedSnags: snagData.closed,
        openSnags: snagData.total - snagData.closed,
        overallStatus: checklist.overallStatus,
      };
    });

    const summary = {
      ready: units.filter((u) => u.readiness >= 80).length,
      pendingSnags: units.reduce((sum, u) => sum + u.openSnags, 0),
      pendingPayment: units.filter((u) => u.paymentScore < 100).length,
      total: units.length,
    };

    return apiSuccess({ units, summary });
  } catch (error) {
    return apiServerError(error);
  }
}
