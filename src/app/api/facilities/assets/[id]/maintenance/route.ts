import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: assetId } = await params;
    const body = await request.json();

    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) return apiNotFound('Asset');

    if (!body.type || !body.description || !body.performedBy) {
      return apiError('type, description and performedBy are required');
    }

    const [log] = await prisma.$transaction([
      prisma.assetMaintenanceLog.create({
        data: {
          assetId,
          type: body.type,
          description: body.description,
          cost: body.cost ? BigInt(body.cost) : BigInt(0),
          performedBy: body.performedBy,
          performedDate: body.performedDate ? new Date(body.performedDate) : new Date(),
          nextDueDate: body.nextDueDate ? new Date(body.nextDueDate) : null,
          remarks: body.remarks,
          documentUrl: body.documentUrl,
        },
      }),
      prisma.asset.update({
        where: { id: assetId },
        data: {
          lastServiceDate: new Date(),
          nextServiceDate: body.nextDueDate ? new Date(body.nextDueDate) : undefined,
        },
      }),
    ]);

    return apiSuccess(log, 201);
  } catch (error) { return apiServerError(error); }
}
