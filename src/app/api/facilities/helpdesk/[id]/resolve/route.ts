import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const ticket = await prisma.helpdeskTicket.findUnique({ where: { id } });
    if (!ticket) return apiNotFound('Ticket');

    const now = new Date();
    const slaBreached = ticket.slaDueAt ? now > ticket.slaDueAt : false;

    const updated = await prisma.helpdeskTicket.update({
      where: { id },
      data: {
        status: 'RESOLVED',
        resolvedAt: now,
        resolvedById: body.resolvedById,
        resolutionNotes: body.resolutionNotes,
        resolvedPhotoUrl: body.resolvedPhotoUrl,
        materialCost: body.materialCost ? BigInt(body.materialCost) : undefined,
        labourCost: body.labourCost ? BigInt(body.labourCost) : undefined,
        totalCost: body.totalCost ? BigInt(body.totalCost) : undefined,
        slaBreached,
      },
    });

    return apiSuccess(updated);
  } catch (error) { return apiServerError(error); }
}
