import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const createVendorSchema = z.object({
  name: z.string().min(1, 'Vendor name is required'),
  category: z.enum(['CIVIL', 'ELECTRICAL', 'PLUMBING', 'PAINTING', 'FLOORING', 'ELEVATOR', 'HVAC', 'SECURITY', 'LANDSCAPING', 'INTERIORS']),
  phone: z.string().min(1, 'Phone is required'),
  orgId: z.string().min(1, 'Org ID is required'),
  companyName: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  gstin: z.string().optional().nullable(),
  pan: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  bankName: z.string().optional().nullable(),
  bankAccount: z.string().optional().nullable(),
  ifsc: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');
    const category = searchParams.get('category');
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = { isActive: true };
    if (orgId) where.orgId = orgId;
    if (category) where.category = category;
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { companyName: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
    ];

    const [data, total] = await prisma.$transaction([
      prisma.vendor.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.vendor.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createVendorSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }
    const vendor = await prisma.vendor.create({ data: parsed.data });
    return apiSuccess(vendor, 201);
  } catch (error) { return apiServerError(error); }
}
