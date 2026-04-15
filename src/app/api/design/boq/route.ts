import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;

    const [data, total] = await prisma.$transaction([
      prisma.bOQItem.findMany({
        where,
        orderBy: { activity: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.bOQItem.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.activity || !body.unit || body.quantity === undefined) {
      return apiError('projectId, activity, unit and quantity are required');
    }
    const item = await prisma.bOQItem.create({
      data: {
        ...body,
        materialRate: body.materialRate ? BigInt(body.materialRate) : BigInt(0),
        labourRate: body.labourRate ? BigInt(body.labourRate) : BigInt(0),
        overheadRate: body.overheadRate ? BigInt(body.overheadRate) : BigInt(0),
        totalRate: body.totalRate ? BigInt(body.totalRate) : BigInt(0),
        totalAmount: body.totalAmount ? BigInt(body.totalAmount) : BigInt(0),
      },
    });
    return apiSuccess(item, 201);
  } catch (error) { return apiServerError(error); }
}
