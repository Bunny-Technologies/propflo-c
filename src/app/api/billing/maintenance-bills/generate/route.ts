import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const CHARGE_HEADS: { field: string; label: string }[] = [
  { field: 'camCharge', label: 'CAM Charges' },
  { field: 'corpusFund', label: 'Corpus Fund' },
  { field: 'sinkingFund', label: 'Sinking Fund' },
  { field: 'waterCharge', label: 'Water Charges' },
  { field: 'powerCharge', label: 'Power Backup' },
  { field: 'parkingCharge', label: 'Parking Charges' },
  { field: 'clubCharge', label: 'Club House' },
  { field: 'nonOccupancyCharge', label: 'Non-Occupancy Charges' },
];

const ZERO = BigInt(0);
const PENALTY_RATE = BigInt(2);
const INTEREST_RATE = BigInt(15);
const HUNDRED = BigInt(100);
const THOUSAND = BigInt(1000);

function previousMonth(month: number, year: number): { month: number; year: number } {
  return month === 1
    ? { month: 12, year: year - 1 }
    : { month: month - 1, year };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      projectId, month, year,
      camCharge, corpusFund, sinkingFund, waterCharge,
      powerCharge, parkingCharge, clubCharge, nonOccupancyCharge,
    } = body;

    if (!projectId || !month || !year) {
      return apiError('projectId, month and year are required');
    }

    const residents = await prisma.resident.findMany({
      where: { projectId, isActive: true },
    });

    if (residents.length === 0) return apiError('No active residents found for this project');

    const existingBills = await prisma.maintenanceBill.findMany({
      where: { projectId, month, year },
      select: { residentId: true },
    });
    const existingResidentIds = new Set(existingBills.map((b) => b.residentId));

    const newResidents = residents.filter((r) => !existingResidentIds.has(r.id));
    if (newResidents.length === 0) {
      return apiError(`Bills already generated for all residents for ${month}/${year}`);
    }

    const lastBill = await prisma.maintenanceBill.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { billNumber: true },
    });

    let sequence = 1;
    if (lastBill) {
      const parts = lastBill.billNumber.split('-');
      sequence = parseInt(parts[parts.length - 1]) + 1;
    }

    const chargeAmounts: Record<string, bigint> = {
      camCharge: BigInt(camCharge || 0),
      corpusFund: BigInt(corpusFund || 0),
      sinkingFund: BigInt(sinkingFund || 0),
      waterCharge: BigInt(waterCharge || 0),
      powerCharge: BigInt(powerCharge || 0),
      parkingCharge: BigInt(parkingCharge || 0),
      clubCharge: BigInt(clubCharge || 0),
      nonOccupancyCharge: BigInt(nonOccupancyCharge || 0),
    };

    const subtotal = Object.values(chargeAmounts).reduce((sum, v) => sum + v, ZERO);
    const dueDate = new Date(year, month - 1, 15);

    const prev = previousMonth(month, year);
    const previousBills = await prisma.maintenanceBill.findMany({
      where: {
        projectId,
        month: prev.month,
        year: prev.year,
        status: { in: ['GENERATED', 'SENT', 'OVERDUE', 'PARTIALLY_PAID'] },
      },
      select: { residentId: true, totalAmount: true, paidAmount: true },
    });
    const previousUnpaidMap = new Map(
      previousBills.map((b) => [b.residentId, b.totalAmount - b.paidAmount])
    );

    const bills = await prisma.$transaction(
      newResidents.map((resident, idx) => {
        const billNumber = `MB-${year}-${String(month).padStart(2, '0')}-${String(sequence + idx).padStart(3, '0')}`;

        const overdueAmount = previousUnpaidMap.get(resident.id) ?? ZERO;
        const penaltyAmount = overdueAmount > ZERO ? (overdueAmount * PENALTY_RATE) / HUNDRED : ZERO;
        const interestAmount = overdueAmount > ZERO ? (overdueAmount * INTEREST_RATE) / THOUSAND : ZERO;
        const totalAmount = subtotal + penaltyAmount + interestAmount;

        return prisma.maintenanceBill.create({
          data: {
            billNumber,
            residentId: resident.id,
            projectId,
            month,
            year,
            ...chargeAmounts,
            subtotal,
            penaltyAmount,
            interestAmount,
            totalAmount,
            dueDate,
            lineItems: {
              create: [
                ...CHARGE_HEADS
                  .filter((ch) => chargeAmounts[ch.field] > ZERO)
                  .map((ch) => ({
                    chargeHead: ch.label,
                    description: ch.label,
                    amount: chargeAmounts[ch.field],
                  })),
                ...(penaltyAmount > ZERO
                  ? [{ chargeHead: 'Late Payment Penalty', description: '2% penalty on previous month overdue', amount: penaltyAmount }]
                  : []),
                ...(interestAmount > ZERO
                  ? [{ chargeHead: 'Interest on Overdue', description: '1.5% monthly interest on overdue amount', amount: interestAmount }]
                  : []),
              ],
            },
          },
          include: { lineItems: true },
        });
      })
    );

    return apiSuccess({ generated: bills.length, skipped: existingResidentIds.size, bills }, 201);
  } catch (error) { return apiServerError(error); }
}
