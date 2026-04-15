import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');

    if (!tenantId) {
      return apiError('tenantId is required');
    }

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) return apiError('Tenant not found');

    const tickets = await prisma.helpdeskTicket.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });

    return apiSuccess({ data: tickets });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tenantId, category, description, priority } = body;

    if (!tenantId || !category || !description) {
      return apiError('tenantId, category and description are required');
    }

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) return apiError('Tenant not found');

    const ticketCount = await prisma.helpdeskTicket.count({
      where: { projectId: tenant.projectId },
    });
    const ticketNumber = `HD-${new Date().getFullYear()}-${String(ticketCount + 1).padStart(4, '0')}`;

    const slaHours: Record<string, number> = {
      URGENT: 4,
      HIGH: 8,
      MEDIUM: 24,
      LOW: 72,
    };
    const prio = priority ?? 'MEDIUM';
    const slaDueAt = new Date();
    slaDueAt.setHours(slaDueAt.getHours() + (slaHours[prio] ?? 24));

    const ticket = await prisma.helpdeskTicket.create({
      data: {
        ticketNumber,
        projectId: tenant.projectId,
        tenantId,
        createdById: tenantId,
        category,
        priority: prio,
        subject: `${category.replace(/_/g, ' ')} - Tenant Request`,
        description,
        status: 'OPEN',
        slaDueAt,
      },
    });

    return apiSuccess(ticket, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
