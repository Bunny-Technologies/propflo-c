import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiNotFound, apiServerError } from '@/lib/api-error';
import { SnagStatus } from '@prisma/client';

const VALID_STATUSES = new Set<string>(Object.values(SnagStatus));

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const snag = await prisma.snag.findUnique({ where: { id } });
    if (!snag) return apiNotFound('Snag');
    return apiSuccess(snag);
  } catch (error) { return apiServerError(error); }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await prisma.snag.findUnique({ where: { id } });
    if (!existing) return apiNotFound('Snag');

    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (body.status && VALID_STATUSES.has(body.status)) {
      data.status = body.status;
    }
    if (body.assignedTo !== undefined) data.assignedTo = body.assignedTo;
    if (body.rectifiedPhotoUrl !== undefined) data.rectifiedPhotoUrl = body.rectifiedPhotoUrl;
    if (body.rectifiedDate !== undefined) data.rectifiedDate = body.rectifiedDate ? new Date(body.rectifiedDate) : null;
    if (body.verifiedDate !== undefined) data.verifiedDate = body.verifiedDate ? new Date(body.verifiedDate) : null;
    if (body.towerName !== undefined) data.towerName = body.towerName;
    if (body.floor !== undefined) data.floor = body.floor != null ? parseInt(body.floor) : null;
    if (body.location !== undefined) data.location = body.location;
    if (body.category !== undefined) data.category = body.category;
    if (body.description !== undefined) data.description = body.description;
    if (body.photoUrl !== undefined) data.photoUrl = body.photoUrl;

    const updated = await prisma.snag.update({ where: { id }, data });
    return apiSuccess(updated);
  } catch (error) { return apiServerError(error); }
}
