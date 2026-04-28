import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { apiSuccess, apiServerError, apiUnauthorized } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) {
      return apiUnauthorized();
    }

    const payload = await verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { orgId: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return apiUnauthorized();
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');

    const projects = await prisma.project.findMany({
      where: { orgId: user.orgId, isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        status: true,
        city: true,
        state: true,
        orgId: true,
        totalArea: true,
        totalUnits: true,
        totalLeasableArea: true,
        isActive: true,
      },
      orderBy: { name: 'asc' },
      take: limit,
    });

    return apiSuccess({
      data: projects.map((p) => ({
        ...p,
        leasableArea: p.totalLeasableArea,
      })),
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('JW')) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    return apiServerError(error);
  }
}
