import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import {
  apiSuccess,
  apiError,
  apiUnauthorized,
  apiForbidden,
  apiNotFound,
  apiServerError,
} from '@/lib/api-error';

const PATCHABLE = new Set([
  'title',
  'description',
  'stage',
  'status',
  'plannedStart',
  'plannedEnd',
  'actualStart',
  'actualEnd',
  'estimatedDays',
  'percentComplete',
  'assignedToId',
  'dependsOnId',
  'towerName',
  'floorNumber',
]);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();
    const payload = await verifyToken(token);
    const { id } = await params;

    const existing = await prisma.constructionTask.findUnique({
      where: { id },
      include: { project: { select: { orgId: true } } },
    });
    if (!existing) return apiNotFound('Task');
    if (existing.project.orgId !== payload.orgId) return apiForbidden();

    const body = (await request.json()) as Record<string, unknown>;
    const data: Record<string, unknown> = {};

    for (const key of Object.keys(body)) {
      if (!PATCHABLE.has(key)) continue;
      const v = body[key];
      if (
        key === 'plannedStart' ||
        key === 'plannedEnd' ||
        key === 'actualStart' ||
        key === 'actualEnd'
      ) {
        data[key] = v ? new Date(v as string) : null;
      } else if (key === 'estimatedDays' || key === 'floorNumber') {
        if (v === '' || v === undefined || v === null) {
          data[key] = null;
        } else {
          const n = parseInt(String(v), 10);
          data[key] = Number.isNaN(n) ? null : n;
        }
      } else if (key === 'percentComplete') {
        data[key] = typeof v === 'number' ? v : parseFloat(String(v));
      } else if (key === 'assignedToId' || key === 'dependsOnId') {
        data[key] = v === '' || v === undefined ? null : v;
      } else {
        data[key] = v;
      }
    }

    if (Object.keys(data).length === 0) return apiError('No valid fields to update');

    const updated = await prisma.constructionTask.update({ where: { id }, data });
    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}
