import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { z } from 'zod';

const createLeadSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().regex(/^\+91\d{10}$/, 'Invalid phone number'),
  email: z.string().email().optional().nullable(),
  source: z.string(),
  projectId: z.string(),
  createdById: z.string(),
  assignedToId: z.string().optional().nullable(),
  interestedBHK: z.string().optional().nullable(),
  budget: z.number().optional().nullable(),
  remarks: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const source = searchParams.get('source');
    const search = searchParams.get('search') || '';
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = { isActive: true };
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;
    if (source) where.source = source;
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
    if (from || to) {
      const dateFilter: Record<string, Date> = {};
      if (from) dateFilter.gte = new Date(from);
      if (to) dateFilter.lte = new Date(to + 'T23:59:59.999Z');
      where.createdAt = dateFilter;
    }

    const [data, total] = await prisma.$transaction([
      prisma.lead.findMany({
        where,
        include: { assignedTo: { select: { id: true, name: true } }, project: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.lead.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createLeadSchema.safeParse(body);
    if (!parsed.success) return apiError(parsed.error.issues[0].message);

    const { source, interestedBHK, budget, ...rest } = parsed.data;
    const lead = await prisma.lead.create({
      data: {
        ...rest,
        source: source as import('@prisma/client').LeadSource,
        interestedBHK: interestedBHK as import('@prisma/client').BHKType | null | undefined,
        budget: budget ? BigInt(budget) : null,
      },
    });
    return apiSuccess(lead, 201);
  } catch (error) { return apiServerError(error); }
}
