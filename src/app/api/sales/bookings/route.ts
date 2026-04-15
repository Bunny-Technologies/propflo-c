import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;

    const [data, total] = await prisma.$transaction([
      prisma.booking.findMany({ where, include: { unit: { select: { unitNumber: true } }, lead: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.booking.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const unit = await prisma.unit.findUnique({ where: { id: body.unitId } });
    if (!unit) return apiError('Unit not found', 404);
    if (unit.status !== 'AVAILABLE' && unit.status !== 'BLOCKED') return apiError('Unit is not available for booking');

    const year = new Date().getFullYear();
    const count = await prisma.booking.count({ where: { bookingNumber: { startsWith: `BK-${year}-` } } });
    const bookingNumber = `BK-${year}-${String(count + 1).padStart(4, '0')}`;

    const booking = await prisma.$transaction(async (tx) => {
      await tx.unit.update({ where: { id: body.unitId }, data: { status: 'BOOKED' } });
      await tx.lead.update({ where: { id: body.leadId }, data: { status: 'CONVERTED' } });
      return tx.booking.create({ data: { ...body, bookingNumber, totalValue: BigInt(body.totalValue || 0), agreementValue: BigInt(body.agreementValue || 0), gstAmount: BigInt(body.gstAmount || 0), parkingCharge: BigInt(body.parkingCharge || 0), clubhouseCharge: BigInt(body.clubhouseCharge || 0), maintenanceDeposit: BigInt(body.maintenanceDeposit || 0), stampDuty: BigInt(body.stampDuty || 0), registrationFee: BigInt(body.registrationFee || 0) } });
    });

    return apiSuccess(booking, 201);
  } catch (error) { return apiServerError(error); }
}
