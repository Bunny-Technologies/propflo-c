import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!body.assignedToId) return apiError('assignedToId is required');

    const ticket = await prisma.helpdeskTicket.findUnique({ where: { id } });
    if (!ticket) return apiNotFound('Ticket');

    const updated = await prisma.helpdeskTicket.update({
      where: { id },
      data: {
        assignedToId: body.assignedToId,
        status: 'ASSIGNED',
      },
    });

    return apiSuccess(updated);
  } catch (error) { return apiServerError(error); }
}
