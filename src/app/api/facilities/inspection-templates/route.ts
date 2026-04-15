import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    const where: Record<string, unknown> = {};
    if (category) where.assetCategory = category;

    const templates = await prisma.inspectionTemplate.findMany({
      where,
      include: { items: { orderBy: { sortOrder: 'asc' } } },
      orderBy: { name: 'asc' },
    });

    return apiSuccess({ data: templates });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, assetCategory, items } = body;

    if (!name || !assetCategory) return apiError('name and assetCategory are required');

    const template = await prisma.inspectionTemplate.create({
      data: {
        name,
        assetCategory,
        items: items?.length
          ? {
              create: (items as { category: string; item: string; sortOrder?: number }[]).map(
                (item, idx) => ({
                  category: item.category,
                  item: item.item,
                  sortOrder: item.sortOrder ?? idx,
                })
              ),
            }
          : undefined,
      },
      include: { items: true },
    });

    return apiSuccess(template, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
