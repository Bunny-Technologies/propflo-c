import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    if (!projectId) return apiError('projectId is required');

    const incidents = await prisma.guardIncident.findMany({
      where: { projectId, type: 'EMERGENCY' },
      orderBy: { incidentDate: 'desc' },
      take: 50,
    });

    return apiSuccess(incidents);
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId) return apiError('projectId is required');

    const project = await prisma.project.findUnique({
      where: { id: body.projectId },
      select: { orgId: true },
    });
    if (!project) return apiError('Project not found', 404);

    const incident = await prisma.guardIncident.create({
      data: {
        projectId: body.projectId,
        guardId: body.guardId || 'sos-panel',
        type: 'EMERGENCY',
        description: body.description || 'SOS Alert triggered from guard panel',
        location: body.location || null,
      },
    });

    const notifiedCount = await prisma.user.count({
      where: {
        orgId: project.orgId,
        isActive: true,
        role: {
          in: [
            'ORG_ADMIN',
            'PROJECT_MANAGER',
            'COMMUNITY_MANAGER',
            'FACILITY_MANAGER',
            'SECURITY_GUARD',
          ],
        },
      },
    });

    return apiSuccess({ incident, notifiedCount }, 201);
  } catch (error) { return apiServerError(error); }
}
