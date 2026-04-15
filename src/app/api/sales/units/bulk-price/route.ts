import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const { unitIds, pricePerSqft, revisedById } = await request.json();
    const results = await prisma.$transaction(
      unitIds.map((unitId: string) =>
        prisma.unit.update({ where: { id: unitId }, data: { currentPrice: BigInt(pricePerSqft) } })
      )
    );
    return apiSuccess({ updated: results.length });
  } catch (error) { return apiServerError(error); }
}
