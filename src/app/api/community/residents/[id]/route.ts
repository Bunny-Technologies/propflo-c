import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const resident = await prisma.resident.findUnique({
      where: { id },
      include: {
        unit: { select: { unitNumber: true, tower: { select: { name: true } } } },
        vehicles: true,
        bills: { orderBy: { createdAt: 'desc' }, take: 12 },
      },
    });
    if (!resident) return apiNotFound('Resident');
    return apiSuccess(resident);
  } catch (error) { return apiServerError(error); }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const resident = await prisma.resident.update({ where: { id }, data: body });
    return apiSuccess(resident);
  } catch (error) { return apiServerError(error); }
}
