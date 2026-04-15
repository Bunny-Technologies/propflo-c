import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const category = searchParams.get('category');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {
      status: { not: 'EXPIRED' },
    };
    if (projectId) where.projectId = projectId;
    if (category) where.category = category;

    const [data, total] = await prisma.$transaction([
      prisma.classified.findMany({
        where,
        include: {
          seller: { select: { id: true, name: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.classified.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.title?.trim() || !body.description?.trim() || !body.projectId || !body.sellerId) {
      return apiError('title, description, projectId and sellerId are required');
    }

    const priceInRupees = parseFloat(body.price || '0');
    if (isNaN(priceInRupees) || priceInRupees < 0) {
      return apiError('price must be a valid non-negative number');
    }
    const priceInPaise = BigInt(Math.round(priceInRupees * 100));

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const classified = await prisma.classified.create({
      data: {
        title: body.title.trim(),
        description: body.description.trim(),
        price: priceInPaise,
        category: body.category || 'OTHER',
        photoUrls: body.photoUrls ?? [],
        sellerId: body.sellerId,
        projectId: body.projectId,
        status: 'ACTIVE',
        expiresAt,
      },
      include: {
        seller: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    return apiSuccess(classified, 201);
  } catch (error) { return apiServerError(error); }
}
