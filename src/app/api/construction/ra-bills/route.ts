import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const raBillItemSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().nonnegative(),
  unit: z.string().min(1, 'Unit is required'),
  rate: z.number().int().nonnegative().default(0),
  amount: z.number().int().nonnegative().default(0),
});

const createRABillSchema = z.object({
  raBillNumber: z.string().min(1, 'RA bill number is required'),
  workOrderId: z.string().min(1, 'Work order ID is required'),
  contractorId: z.string().min(1, 'Contractor ID is required'),
  createdById: z.string().min(1, 'Created by ID is required'),
  status: z.enum(['DRAFT', 'SUBMITTED', 'SITE_APPROVED', 'PM_APPROVED', 'FINANCE_APPROVED', 'PAID', 'REJECTED']).optional(),
  billPeriodStart: z.string().min(1, 'Bill period start is required'),
  billPeriodEnd: z.string().min(1, 'Bill period end is required'),
  grossAmount: z.number().int().nonnegative().optional(),
  retentionAmount: z.number().int().nonnegative().optional(),
  tdsAmount: z.number().int().nonnegative().optional(),
  netPayable: z.number().int().nonnegative().optional(),
  items: z.array(raBillItemSchema).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const contractorId = searchParams.get('contractorId');
    const workOrderId = searchParams.get('workOrderId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (contractorId) where.contractorId = contractorId;
    if (workOrderId) where.workOrderId = workOrderId;
    if (status) where.status = status;

    const [data, total] = await prisma.$transaction([
      prisma.rABill.findMany({
        where,
        include: {
          contractor: { select: { name: true, companyName: true } },
          workOrder: { select: { workOrderNumber: true, scope: true } },
          createdBy: { select: { name: true } },
          items: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.rABill.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createRABillSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }
    const { items, billPeriodStart, billPeriodEnd, grossAmount, retentionAmount, tdsAmount, netPayable, ...billData } = parsed.data;

    const raBill = await prisma.rABill.create({
      data: {
        ...billData,
        billPeriodStart: new Date(billPeriodStart),
        billPeriodEnd: new Date(billPeriodEnd),
        grossAmount: BigInt(grossAmount ?? 0),
        retentionAmount: BigInt(retentionAmount ?? 0),
        tdsAmount: BigInt(tdsAmount ?? 0),
        netPayable: BigInt(netPayable ?? 0),
        items: items?.length ? {
          create: items.map((item) => ({
            ...item,
            rate: BigInt(item.rate),
            amount: BigInt(item.amount),
          })),
        } : undefined,
      },
      include: { items: true },
    });

    return apiSuccess(raBill, 201);
  } catch (error) { return apiServerError(error); }
}
