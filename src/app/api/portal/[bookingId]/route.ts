import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await params;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        unit: {
          include: {
            tower: { select: { name: true, floors: true } },
          },
        },
        project: {
          select: { id: true, name: true, status: true, type: true, logoUrl: true },
        },
        milestones: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!booking) return apiNotFound('Booking');

    const totalAmount = Number(booking.totalValue);
    const paidTotal = booking.milestones.reduce(
      (sum, m) => sum + Number(m.paidAmount),
      0
    );
    const progressPercent = totalAmount > 0 ? Math.round((paidTotal / totalAmount) * 100) : 0;

    return apiSuccess({
      booking: {
        id: booking.id,
        bookingNumber: booking.bookingNumber,
        customerName: booking.customerName,
        status: booking.status,
        agreementValue: booking.agreementValue.toString(),
        totalValue: booking.totalValue.toString(),
      },
      unit: {
        unitNumber: booking.unit.unitNumber,
        floor: booking.unit.floor,
        bhk: booking.unit.bhk,
        superArea: booking.unit.superArea,
        facing: booking.unit.facing,
        towerName: booking.unit.tower.name,
      },
      project: booking.project,
      milestones: booking.milestones.map((m) => ({
        id: m.id,
        name: m.name,
        amount: m.amount.toString(),
        paidAmount: m.paidAmount.toString(),
        status: m.status,
        dueDate: m.dueDate,
        sortOrder: m.sortOrder,
      })),
      progressPercent,
    });
  } catch (error) {
    return apiServerError(error);
  }
}
