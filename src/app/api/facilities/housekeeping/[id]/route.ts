import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiNotFound, apiError } from '@/lib/api-error';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const task = await prisma.housekeepingTask.findUnique({
      where: { id },
      include: { completions: { orderBy: { date: 'desc' }, take: 30 } },
    });
    if (!task) return apiNotFound('Housekeeping task');
    return apiSuccess(task);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const task = await prisma.housekeepingTask.update({
      where: { id },
      data: body,
    });
    return apiSuccess(task);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { date, status, remarks, completedById } = body;

    if (!date || !status) return apiError('date and status are required');

    const completion = await prisma.housekeepingCompletion.upsert({
      where: { taskId_date: { taskId: id, date: new Date(date) } },
      create: {
        taskId: id,
        date: new Date(date),
        status,
        remarks,
        completedById,
        completedAt: status === 'COMPLETED' ? new Date() : null,
      },
      update: {
        status,
        remarks,
        completedById,
        completedAt: status === 'COMPLETED' ? new Date() : null,
      },
    });

    return apiSuccess(completion);
  } catch (error) {
    return apiServerError(error);
  }
}
