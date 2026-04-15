import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const meterType = searchParams.get('meterType');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (meterType) where.meterType = meterType;

    const data = await prisma.utilityMeter.findMany({
      where,
      orderBy: { meterNumber: 'asc' },
    });

    return apiSuccess({ data });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.meterNumber || !body.meterType) {
      return apiError('projectId, meterNumber and meterType are required');
    }
    const meter = await prisma.utilityMeter.create({ data: body });
    return apiSuccess(meter, 201);
  } catch (error) { return apiServerError(error); }
}
