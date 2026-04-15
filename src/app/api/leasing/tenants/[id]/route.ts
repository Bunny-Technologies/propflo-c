import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const tenant = await prisma.tenant.findUnique({ where: { id }, include: { leases: true, invoices: { orderBy: { createdAt: 'desc' } }, activities: { orderBy: { createdAt: 'desc' } } } });
    if (!tenant) return apiNotFound('Tenant');
    return apiSuccess(tenant);
  } catch (error) { return apiServerError(error); }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const tenant = await prisma.tenant.update({ where: { id }, data: body });
    return apiSuccess(tenant);
  } catch (error) { return apiServerError(error); }
}
