import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const lease = await prisma.lease.findUnique({ where: { id }, include: { tenant: true, unit: true, invoices: { orderBy: { year: 'desc', month: 'desc' } } } });
    if (!lease) return apiNotFound('Lease');
    return apiSuccess(lease);
  } catch (error) { return apiServerError(error); }
}
