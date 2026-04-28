import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const createBookingSchema = z.object({
  unitId: z.string().min(1, 'Unit ID is required'),
  leadId: z.string().min(1, 'Lead ID is required'),
  projectId: z.string().min(1, 'Project ID is required'),
  createdById: z.string().min(1, 'Created by ID is required'),
  customerName: z.string().min(1, 'Customer name is required'),
  customerPhone: z.string().min(1, 'Customer phone is required'),
  customerEmail: z.string().email().optional().nullable(),
  customerPan: z.string().optional().nullable(),
  customerAadhaar: z.string().optional().nullable(),
  customerAddress: z.string().optional().nullable(),
  status: z.enum(['INITIATED', 'TOKEN_PAID', 'AGREEMENT_DRAFT', 'AGREEMENT_SIGNED', 'LOAN_APPLIED', 'LOAN_APPROVED', 'LOAN_REJECTED', 'REGISTRATION_PENDING', 'REGISTERED', 'CANCELLED']).optional(),
  totalValue: z.number().int().nonnegative().default(0),
  agreementValue: z.number().int().nonnegative().default(0),
  gstAmount: z.number().int().nonnegative().default(0),
  parkingCharge: z.number().int().nonnegative().default(0),
  clubhouseCharge: z.number().int().nonnegative().default(0),
  maintenanceDeposit: z.number().int().nonnegative().default(0),
  stampDuty: z.number().int().nonnegative().default(0),
  registrationFee: z.number().int().nonnegative().default(0),
  legalCharge: z.number().int().nonnegative().optional(),
  paymentPlanId: z.string().optional().nullable(),
  loanRequired: z.boolean().optional(),
  loanBank: z.string().optional().nullable(),
  loanAmount: z.number().int().nonnegative().optional().nullable(),
});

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
      prisma.booking.findMany({ where, include: { unit: { select: { unitNumber: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.booking.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }
    const data = parsed.data;

    const unit = await prisma.unit.findUnique({ where: { id: data.unitId } });
    if (!unit) return apiError('Unit not found', 404);
    if (unit.status !== 'AVAILABLE' && unit.status !== 'BLOCKED') return apiError('Unit is not available for booking');

    const year = new Date().getFullYear();
    const count = await prisma.booking.count({ where: { bookingNumber: { startsWith: `BK-${year}-` } } });
    const bookingNumber = `BK-${year}-${String(count + 1).padStart(4, '0')}`;

    const booking = await prisma.$transaction(async (tx) => {
      await tx.unit.update({ where: { id: data.unitId }, data: { status: 'BOOKED' } });
      await tx.lead.update({ where: { id: data.leadId }, data: { status: 'CONVERTED' } });
      return tx.booking.create({ data: { ...data, bookingNumber, totalValue: BigInt(data.totalValue), agreementValue: BigInt(data.agreementValue), gstAmount: BigInt(data.gstAmount), parkingCharge: BigInt(data.parkingCharge), clubhouseCharge: BigInt(data.clubhouseCharge), maintenanceDeposit: BigInt(data.maintenanceDeposit), stampDuty: BigInt(data.stampDuty), registrationFee: BigInt(data.registrationFee), loanAmount: data.loanAmount != null ? BigInt(data.loanAmount) : null } });
    });

    return apiSuccess(booking, 201);
  } catch (error) { return apiServerError(error); }
}
