import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const visitor = await prisma.visitorEntry.findUnique({ where: { id } });
    if (!visitor) return apiNotFound('Visitor entry');

    const updated = await prisma.visitorEntry.update({
      where: { id },
      data: { checkOut: new Date(), status: 'CHECKED_OUT' },
    });
    return apiSuccess(updated);
  } catch (error) { return apiServerError(error); }
}
