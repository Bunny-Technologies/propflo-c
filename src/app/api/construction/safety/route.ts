import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const severity = searchParams.get('severity');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (severity) where.severity = severity;

    const [data, total] = await prisma.$transaction([
      prisma.safetyIncident.findMany({
        where,
        orderBy: { incidentDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.safetyIncident.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.incidentDate || !body.severity || !body.description || !body.reportedById) {
      return apiError('projectId, incidentDate, severity, description and reportedById are required');
    }
    const incident = await prisma.safetyIncident.create({
      data: { ...body, incidentDate: new Date(body.incidentDate) },
    });
    return apiSuccess(incident, 201);
  } catch (error) { return apiServerError(error); }
}
