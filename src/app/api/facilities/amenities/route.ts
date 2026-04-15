import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    const where: Record<string, unknown> = { isActive: true };
    if (projectId) where.projectId = projectId;

    const data = await prisma.amenity.findMany({
      where,
      include: { _count: { select: { bookings: true } } },
      orderBy: { name: 'asc' },
    });

    return apiSuccess({ data });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name || !body.projectId) {
      return apiError('name and projectId are required');
    }
    const amenity = await prisma.amenity.create({ data: body });
    return apiSuccess(amenity, 201);
  } catch (error) { return apiServerError(error); }
}
