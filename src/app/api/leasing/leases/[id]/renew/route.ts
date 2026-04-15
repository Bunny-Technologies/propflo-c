import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const lease = await prisma.lease.update({ where: { id }, data: { status: 'RENEWED', renewalDate: new Date(), endDate: new Date(body.newEndDate), monthlyRent: BigInt(body.newRent || 0) } });
    return apiSuccess(lease);
  } catch (error) { return apiServerError(error); }
}
