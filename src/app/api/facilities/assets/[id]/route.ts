import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const asset = await prisma.asset.findUnique({
      where: { id },
      include: { maintenanceLogs: { orderBy: { performedDate: 'desc' }, take: 10 } },
    });
    if (!asset) return apiNotFound('Asset');
    return apiSuccess(asset);
  } catch (error) { return apiServerError(error); }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const asset = await prisma.asset.update({ where: { id }, data: body });
    return apiSuccess(asset);
  } catch (error) { return apiServerError(error); }
}
