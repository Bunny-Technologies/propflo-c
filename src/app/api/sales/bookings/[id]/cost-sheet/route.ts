import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const costSheet = await prisma.costSheet.findUnique({ where: { bookingId: id } });
    return apiSuccess(costSheet);
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const costSheet = await prisma.costSheet.create({ data: { ...body, bookingId: id, baseAmount: BigInt(body.baseAmount || 0), floorPremium: BigInt(body.floorPremium || 0), facingPremium: BigInt(body.facingPremium || 0), cornerPremium: BigInt(body.cornerPremium || 0), parkingCharge: BigInt(body.parkingCharge || 0), clubhouseCharge: BigInt(body.clubhouseCharge || 0), maintenanceDeposit: BigInt(body.maintenanceDeposit || 0), legalCharge: BigInt(body.legalCharge || 0), subtotal: BigInt(body.subtotal || 0), gstAmount: BigInt(body.gstAmount || 0), stampDutyAmount: BigInt(body.stampDutyAmount || 0), registrationFee: BigInt(body.registrationFee || 0), grandTotal: BigInt(body.grandTotal || 0), basePricePerSqft: BigInt(body.basePricePerSqft || 0) } });
    return apiSuccess(costSheet, 201);
  } catch (error) { return apiServerError(error); }
}
