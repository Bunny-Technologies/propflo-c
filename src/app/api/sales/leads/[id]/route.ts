import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: { assignedTo: { select: { name: true } }, project: { select: { name: true } }, activities: { orderBy: { createdAt: 'desc' }, take: 20 }, siteVisits: { orderBy: { scheduledAt: 'desc' } } },
    });
    if (!lead) return apiNotFound('Lead');
    return apiSuccess(lead);
  } catch (error) { return apiServerError(error); }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const lead = await prisma.lead.update({ where: { id }, data: body });
    return apiSuccess(lead);
  } catch (error) { return apiServerError(error); }
}
