import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));
    const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));

    if (!projectId) return apiError('projectId is required');

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const logs = await prisma.assetMaintenanceLog.findMany({
      where: {
        asset: { projectId },
        nextDueDate: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      include: {
        asset: {
          select: {
            id: true,
            name: true,
            assetCode: true,
            category: true,
            location: true,
            projectId: true,
          },
        },
      },
      orderBy: { nextDueDate: 'asc' },
    });

    return apiSuccess({ data: logs, year, month });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.assetId || !body.type || !body.description || !body.performedBy) {
      return apiError('assetId, type, description and performedBy are required');
    }

    const validTypes = ['PREVENTIVE', 'CORRECTIVE', 'BREAKDOWN', 'AMC'];
    if (!validTypes.includes(body.type)) {
      return apiError(`type must be one of: ${validTypes.join(', ')}`);
    }

    const asset = await prisma.asset.findUnique({ where: { id: body.assetId } });
    if (!asset) return apiError('Asset not found', 404);

    const log = await prisma.assetMaintenanceLog.create({
      data: {
        assetId: body.assetId,
        type: body.type,
        description: body.description,
        cost: body.cost ? BigInt(body.cost) : BigInt(0),
        performedBy: body.performedBy,
        performedDate: body.performedDate ? new Date(body.performedDate) : new Date(),
        nextDueDate: body.nextDueDate ? new Date(body.nextDueDate) : null,
        remarks: body.remarks ?? null,
        documentUrl: body.documentUrl ?? null,
      },
      include: {
        asset: {
          select: {
            id: true,
            name: true,
            assetCode: true,
            category: true,
            location: true,
          },
        },
      },
    });

    return apiSuccess(log, 201);
  } catch (error) { return apiServerError(error); }
}
