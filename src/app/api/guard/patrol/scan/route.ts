import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.guardId || !body.checkpointId) {
      return apiError('projectId, guardId and checkpointId are required');
    }

    const log = await prisma.patrolLog.create({
      data: {
        projectId: body.projectId,
        guardId: body.guardId,
        checkpointId: body.checkpointId,
        scannedAt: new Date(),
        latitude: body.latitude,
        longitude: body.longitude,
        remarks: body.remarks,
        photoUrl: body.photoUrl,
      },
    });

    return apiSuccess(log, 201);
  } catch (error) { return apiServerError(error); }
}
