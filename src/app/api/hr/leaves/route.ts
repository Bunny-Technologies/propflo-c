import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth, type AuthContext, ROLE_GROUPS } from '@/lib/api-auth';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

async function handleGet(req: NextRequest, ctx: AuthContext) {
  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId');
  const status = searchParams.get('status');
  const limit = parseInt(searchParams.get('limit') || '50');

  const where: Record<string, unknown> = {};
  if (status) where.status = status;

  const data = await prisma.leaveRequest.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  const employees = await prisma.employee.findMany({
    where: projectId ? { projectId } : {},
    select: { id: true, name: true, designation: true, department: true },
  });
  const empMap = new Map(employees.map((e) => [e.id, e]));

  const enriched = data.map((lr) => ({
    ...lr,
    employee: empMap.get(lr.employeeId) || null,
  }));

  return apiSuccess({ data: enriched });
}

async function handlePost(req: NextRequest, ctx: AuthContext) {
  const body = await req.json();
  if (!body.employeeId || !body.leaveType || !body.startDate || !body.endDate || !body.days) {
    return apiError('employeeId, leaveType, startDate, endDate, and days are required');
  }

  const lr = await prisma.leaveRequest.create({
    data: {
      employeeId: body.employeeId,
      leaveType: body.leaveType,
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
      days: body.days,
      reason: body.reason || null,
      status: 'PENDING',
    },
  });

  return apiSuccess(lr, 201);
}

export const GET = withAuth(handleGet);
export const POST = withAuth(handlePost);
