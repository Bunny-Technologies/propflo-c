import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ticket = await prisma.helpdeskTicket.findUnique({
      where: { id },
      include: {
        resident: { select: { name: true, unitId: true, unit: { select: { unitNumber: true } } } },
        assignedTo: { select: { name: true, email: true } },
        comments: {
          include: { author: { select: { name: true } } },
          orderBy: { createdAt: 'asc' },
        },
        asset: { select: { name: true, assetCode: true } },
      },
    });

    if (!ticket) return apiNotFound('Ticket');
    return apiSuccess(ticket);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.helpdeskTicket.findUnique({ where: { id } });
    if (!existing) return apiNotFound('Ticket');

    const data: Record<string, unknown> = {};

    if (body.status) data.status = body.status;
    if (body.assignedToId !== undefined) data.assignedToId = body.assignedToId;
    if (body.priority) data.priority = body.priority;
    if (body.resolutionNotes) data.resolutionNotes = body.resolutionNotes;

    if (body.status === 'RESOLVED') {
      data.resolvedAt = body.resolvedAt ? new Date(body.resolvedAt) : new Date();
    }

    if (body.status === 'CLOSED') {
      data.closedAt = new Date();
    }

    if (body.status === 'REOPENED') {
      data.reopenedAt = new Date();
      data.reopenCount = { increment: 1 };
      data.resolvedAt = null;
    }

    if (Object.keys(data).length === 0) {
      return apiError('No valid fields to update');
    }

    const updated = await prisma.helpdeskTicket.update({ where: { id }, data });
    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}
