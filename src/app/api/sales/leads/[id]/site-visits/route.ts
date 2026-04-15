import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const visit = await prisma.siteVisit.create({ data: { ...body, leadId: id } });
    await prisma.lead.update({ where: { id }, data: { status: 'SITE_VISIT_SCHEDULED' } });
    return apiSuccess(visit, 201);
  } catch (error) { return apiServerError(error); }
}
