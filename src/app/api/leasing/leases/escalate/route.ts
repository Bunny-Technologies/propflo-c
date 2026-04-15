import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(_request: NextRequest) {
  try {
    const now = new Date();

    const eligibleLeases = await prisma.lease.findMany({
      where: {
        status: 'ACTIVE',
        escalationFreqMonths: { gt: 0 },
        escalationPercent: { gt: 0 },
        OR: [
          { lastEscalationDate: null },
          { lastEscalationDate: { not: null } },
        ],
      },
      include: { tenant: true },
    });

    const leasesToEscalate = eligibleLeases.filter((lease) => {
      if (!lease.lastEscalationDate) {
        const startPlusFreq = new Date(lease.startDate);
        startPlusFreq.setMonth(startPlusFreq.getMonth() + lease.escalationFreqMonths);
        return startPlusFreq <= now;
      }
      const nextEscalation = new Date(lease.lastEscalationDate);
      nextEscalation.setMonth(nextEscalation.getMonth() + lease.escalationFreqMonths);
      return nextEscalation <= now;
    });

    if (leasesToEscalate.length === 0) {
      return NextResponse.json({ escalated: 0, message: 'No leases due for escalation' });
    }

    let escalatedCount = 0;

    for (const lease of leasesToEscalate) {
      const currentRent = lease.monthlyRent;
      const multiplier = 1 + lease.escalationPercent / 100;
      const newRent = BigInt(Math.round(Number(currentRent) * multiplier));

      await prisma.$transaction([
        prisma.lease.update({
          where: { id: lease.id },
          data: {
            monthlyRent: newRent,
            lastEscalationDate: now,
          },
        }),
        prisma.tenantActivity.create({
          data: {
            tenantId: lease.tenantId,
            type: 'NOTE',
            title: 'Rent Escalation Applied',
            body: `Monthly rent escalated from ₹${(Number(currentRent) / 100).toLocaleString('en-IN')} to ₹${(Number(newRent) / 100).toLocaleString('en-IN')} (${lease.escalationPercent}% increase) for lease ${lease.leaseNumber}`,
            createdById: 'SYSTEM',
          },
        }),
      ]);

      escalatedCount++;
    }

    return NextResponse.json({
      escalated: escalatedCount,
      message: `${escalatedCount} lease(s) escalated successfully`,
    });
  } catch (error) {
    console.error('Lease escalation error:', error);
    return NextResponse.json(
      { error: 'Failed to run lease escalation' },
      { status: 500 }
    );
  }
}
