import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const activities = await prisma.leadActivity.findMany({ where: { leadId: id }, orderBy: { createdAt: 'desc' }, include: { createdBy: { select: { name: true } } } });
    return apiSuccess(activities);
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const activity = await prisma.leadActivity.create({ data: { ...body, leadId: id } });
    return apiSuccess(activity, 201);
  } catch (error) { return apiServerError(error); }
}
