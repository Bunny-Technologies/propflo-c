import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const unit = await prisma.unit.findUnique({ where: { id }, include: { tower: true, bookings: true, residents: true } });
    if (!unit) return apiNotFound('Unit');
    return apiSuccess(unit);
  } catch (error) { return apiServerError(error); }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const unit = await prisma.unit.update({ where: { id }, data: body });
    return apiSuccess(unit);
  } catch (error) { return apiServerError(error); }
}
