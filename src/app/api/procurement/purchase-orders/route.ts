import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { verifyToken } from '@/lib/auth-utils';

const poItemSchema = z.object({
  description: z.string().default(''),
  materialName: z.string().optional().nullable(),
  quantity: z.number().nonnegative().default(0),
  unit: z.string().default('units'),
  unitPrice: z.number().int().nonnegative().default(0),
  totalPrice: z.number().int().nonnegative().optional(),
});

const createPOSchema = z.object({
  vendorId: z.string().min(1, 'Vendor ID is required'),
  projectId: z.string().min(1, 'Project ID is required'),
  createdById: z.string().optional(),
  poNumber: z.string().optional(),
  status: z.enum(['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED']).optional(),
  deliveryDate: z.string().optional().nullable(),
  paymentTerms: z.string().optional().nullable(),
  remarks: z.string().optional().nullable(),
  totalAmount: z.number().int().nonnegative().optional(),
  gstAmount: z.number().int().nonnegative().optional(),
  grandTotal: z.number().int().nonnegative().optional(),
  items: z.array(poItemSchema).optional(),
});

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
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (vendorId) where.vendorId = vendorId;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { poNumber: { contains: search, mode: 'insensitive' } },
        { vendor: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await prisma.$transaction([
      prisma.purchaseOrder.findMany({
        where,
        include: {
          vendor: { select: { id: true, name: true, companyName: true } },
          _count: { select: { items: true } },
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
    const parsed = createPOSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }
    const data = parsed.data;

    let createdById = data.createdById;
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

    const poNumber = data.poNumber || (await generatePONumber());

    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        vendorId: data.vendorId,
        projectId: data.projectId,
        createdById,
        status: data.status ?? 'DRAFT',
        deliveryDate: data.deliveryDate ? new Date(data.deliveryDate) : null,
        paymentTerms: data.paymentTerms ?? null,
        remarks: data.remarks ?? null,
        totalAmount: BigInt(data.totalAmount ?? 0),
        gstAmount: BigInt(data.gstAmount ?? 0),
        grandTotal: BigInt(data.grandTotal ?? 0),
        items: data.items?.length ? {
          create: data.items.map((item) => ({
            description: item.description,
            materialName: item.materialName ?? null,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: BigInt(item.unitPrice),
            totalPrice: item.totalPrice != null
              ? BigInt(item.totalPrice)
              : BigInt(item.unitPrice * item.quantity),
          })),
        } : undefined,
      },
      include: { items: true, vendor: { select: { name: true } } },
    });

    return apiSuccess(po, 201);
  } catch (error) { return apiServerError(error); }
}
