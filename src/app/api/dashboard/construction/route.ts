import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    const where = projectId ? { projectId } : {};

    const [totalTasks, notStarted, inProgress, completed, delayed, totalSnags, openSnags, totalIncidents] = await prisma.$transaction([
      prisma.constructionTask.count({ where }),
      prisma.constructionTask.count({ where: { ...where, status: 'NOT_STARTED' } }),
      prisma.constructionTask.count({ where: { ...where, status: 'IN_PROGRESS' } }),
      prisma.constructionTask.count({ where: { ...where, status: 'COMPLETED' } }),
      prisma.constructionTask.count({ where: { ...where, status: 'DELAYED' } }),
      prisma.snag.count({ where }),
      prisma.snag.count({ where: { ...where, status: { in: ['IDENTIFIED', 'ASSIGNED', 'IN_PROGRESS'] } } }),
      prisma.safetyIncident.count({ where }),
    ]);

    return apiSuccess({
      totalTasks,
      notStarted,
      inProgress,
      completed,
      delayed,
      completionPercent: totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0,
      totalSnags,
      openSnags,
      totalIncidents,
    });
  } catch (error) { return apiServerError(error); }
}
