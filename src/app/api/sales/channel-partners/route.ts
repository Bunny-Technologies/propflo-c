import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');
    const where: Record<string, unknown> = { isActive: true };
    if (orgId) where.orgId = orgId;
    const data = await prisma.channelPartner.findMany({ where, orderBy: { name: 'asc' } });
    return apiSuccess({ data });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const partner = await prisma.channelPartner.create({ data: body });
    return apiSuccess(partner, 201);
  } catch (error) { return apiServerError(error); }
}
