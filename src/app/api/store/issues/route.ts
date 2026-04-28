import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

async function generateIssueNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const last = await prisma.materialIssue.findFirst({
    where: { issueNumber: { startsWith: `MI-${year}-` } },
    orderBy: { issueNumber: 'desc' },
    select: { issueNumber: true },
  });
  let seq = 1;
  if (last) {
    const parts = last.issueNumber.split('-');
    seq = parseInt(parts[parts.length - 1]) + 1;
  }
  return `MI-${year}-${String(seq).padStart(4, '0')}`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;

    const [data, total] = await prisma.$transaction([
      prisma.materialIssue.findMany({
        where,
        orderBy: { issueDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.materialIssue.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.materialName || !body.quantity || !body.unit || !body.issuedTo || !body.issuedById) {
      return apiError('projectId, materialName, quantity, unit, issuedTo and issuedById are required');
    }

    const issueNumber: string = body.issueNumber || (await generateIssueNumber());

    const issue = await prisma.materialIssue.create({
      data: {
        issueNumber,
        projectId: body.projectId,
        materialName: body.materialName,
        quantity: parseFloat(body.quantity),
        unit: body.unit,
        issuedTo: body.issuedTo,
        issuedById: body.issuedById,
        workOrderId: body.workOrderId ?? null,
        issueDate: body.issueDate ? new Date(body.issueDate) : new Date(),
        remarks: body.remarks ?? null,
      },
    });
    return apiSuccess(issue, 201);
  } catch (error) { return apiServerError(error); }
}
