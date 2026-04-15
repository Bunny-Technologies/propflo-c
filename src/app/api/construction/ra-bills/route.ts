import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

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
    if (!body.raBillNumber || !body.workOrderId || !body.contractorId || !body.createdById) {
      return apiError('raBillNumber, workOrderId, contractorId and createdById are required');
    }

    const { items, ...billData } = body;
    const raBill = await prisma.rABill.create({
      data: {
        ...billData,
        billPeriodStart: new Date(billData.billPeriodStart),
        billPeriodEnd: new Date(billData.billPeriodEnd),
        grossAmount: billData.grossAmount ? BigInt(billData.grossAmount) : BigInt(0),
        retentionAmount: billData.retentionAmount ? BigInt(billData.retentionAmount) : BigInt(0),
        tdsAmount: billData.tdsAmount ? BigInt(billData.tdsAmount) : BigInt(0),
        netPayable: billData.netPayable ? BigInt(billData.netPayable) : BigInt(0),
        items: items?.length ? {
          create: items.map((item: Record<string, unknown>) => ({
            ...item,
            rate: item.rate ? BigInt(item.rate as number) : BigInt(0),
            amount: item.amount ? BigInt(item.amount as number) : BigInt(0),
          })),
        } : undefined,
      },
      include: { items: true },
    });

    return apiSuccess(raBill, 201);
  } catch (error) { return apiServerError(error); }
}
