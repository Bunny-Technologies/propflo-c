import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (body.nextDueDate) body.nextDueDate = new Date(body.nextDueDate);
    const task = await prisma.gardeningTask.update({ where: { id }, data: body });
    return apiSuccess(task);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const task = await prisma.gardeningTask.update({
      where: { id },
      data: { isActive: false },
    });
    return apiSuccess(task);
  } catch (error) {
    return apiServerError(error);
  }
}
