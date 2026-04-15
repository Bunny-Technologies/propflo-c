import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get('vendorId');
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (vendorId) where.vendorId = vendorId;
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;

    const [data, total] = await prisma.$transaction([
      prisma.vendorInvoice.findMany({
        where,
        include: {
          vendor: { select: { name: true, companyName: true } },
          po: { select: { poNumber: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.vendorInvoice.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.invoiceNumber || !body.vendorId || !body.projectId || !body.invoiceDate || !body.dueDate) {
      return apiError('invoiceNumber, vendorId, projectId, invoiceDate and dueDate are required');
    }
    const invoice = await prisma.vendorInvoice.create({
      data: {
        ...body,
        invoiceDate: new Date(body.invoiceDate),
        dueDate: new Date(body.dueDate),
        amount: body.amount ? BigInt(body.amount) : BigInt(0),
        gstAmount: body.gstAmount ? BigInt(body.gstAmount) : BigInt(0),
        tdsAmount: body.tdsAmount ? BigInt(body.tdsAmount) : BigInt(0),
        netPayable: body.netPayable ? BigInt(body.netPayable) : BigInt(0),
      },
    });
    return apiSuccess(invoice, 201);
  } catch (error) { return apiServerError(error); }
}
