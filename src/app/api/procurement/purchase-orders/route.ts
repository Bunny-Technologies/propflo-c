import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { verifyToken } from '@/lib/auth-utils';

async function generatePONumber(): Promise<string> {
  const year = new Date().getFullYear();
  const lastPO = await prisma.purchaseOrder.findFirst({
    where: { poNumber: { startsWith: `PO-${year}-` } },
    orderBy: { createdAt: 'desc' },
    select: { poNumber: true },
  });
  let seq = 1;
  if (lastPO) {
    const parts = lastPO.poNumber.split('-');
    seq = parseInt(parts[parts.length - 1]) + 1;
  }
  return `PO-${year}-${String(seq).padStart(4, '0')}`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const vendorId = searchParams.get('vendorId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (vendorId) where.vendorId = vendorId;
    if (status) where.status = status;

    const [data, total] = await prisma.$transaction([
      prisma.purchaseOrder.findMany({
        where,
        include: {
          vendor: { select: { name: true, companyName: true } },
          items: true,
          createdBy: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.purchaseOrder.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.vendorId || !body.projectId) {
      return apiError('vendorId and projectId are required');
    }

    let createdById = body.createdById as string | undefined;
    if (!createdById) {
      const token = request.cookies.get('neev-token')?.value;
      if (token) {
        const payload = await verifyToken(token);
        createdById = payload.userId;
      }
    }
    if (!createdById) {
      return apiError('createdById is required (or must be authenticated)');
    }

    const poNumber = body.poNumber || (await generatePONumber());

    const items = body.items as Array<Record<string, unknown>> | undefined;

    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        vendorId: body.vendorId,
        projectId: body.projectId,
        createdById,
        status: body.status ?? 'DRAFT',
        deliveryDate: body.deliveryDate ? new Date(body.deliveryDate) : null,
        paymentTerms: body.paymentTerms ?? null,
        remarks: body.remarks ?? null,
        totalAmount: body.totalAmount ? BigInt(body.totalAmount) : BigInt(0),
        gstAmount: body.gstAmount ? BigInt(body.gstAmount) : BigInt(0),
        grandTotal: body.grandTotal ? BigInt(body.grandTotal) : BigInt(0),
        items: items?.length ? {
          create: items.map((item) => ({
            description: (item.description as string) ?? '',
            materialName: (item.materialName as string) ?? null,
            quantity: (item.quantity as number) ?? 0,
            unit: (item.unit as string) ?? 'units',
            unitPrice: item.unitPrice ? BigInt(item.unitPrice as number) : BigInt(0),
            totalPrice: item.totalPrice
              ? BigInt(item.totalPrice as number)
              : BigInt(((item.unitPrice as number) ?? 0) * ((item.quantity as number) ?? 0)),
          })),
        } : undefined,
      },
      include: { items: true, vendor: { select: { name: true } } },
    });

    return apiSuccess(po, 201);
  } catch (error) { return apiServerError(error); }
}
