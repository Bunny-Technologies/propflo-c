import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { getCurrentUser } from '@/lib/auth';
import { isValidEntity, isWhitelistedField, type EntityName, type ReportConfig } from '@/lib/report-entities';

function validateReportConfig(body: Partial<ReportConfig>): string | null {
  if (!body.entity || !isValidEntity(body.entity)) {
    return 'Invalid entity';
  }
  if (!body.columns || body.columns.length === 0) {
    return 'At least one column is required';
  }
  const entity = body.entity as EntityName;
  const invalidCols = body.columns.filter((c) => !isWhitelistedField(entity, c));
  if (invalidCols.length > 0) {
    return `Invalid columns: ${invalidCols.join(', ')}`;
  }
  if (body.groupBy && !isWhitelistedField(entity, body.groupBy)) {
    return `Invalid groupBy field: ${body.groupBy}`;
  }
  if (body.sort?.field && !isWhitelistedField(entity, body.sort.field)) {
    return `Invalid sort field: ${body.sort.field}`;
  }
  return null;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError('Unauthorized', 401);

    const reports = await prisma.savedReport.findMany({
      where: { userId: user.id, orgId: user.orgId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        entity: true,
        columns: true,
        filters: true,
        groupBy: true,
        aggregates: true,
        sortField: true,
        sortDirection: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return apiSuccess({ data: reports });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError('Unauthorized', 401);

    const body = await request.json();
    const { name, entity, columns, filters, groupBy, aggregates, sort } = body as {
      name: string;
      entity: string;
      columns: string[];
      filters?: ReportConfig['filters'];
      groupBy?: string;
      aggregates?: ReportConfig['aggregates'];
      sort?: ReportConfig['sort'];
    };

    if (!name || name.trim().length === 0) {
      return apiError('Report name is required');
    }

    const validationError = validateReportConfig({ entity: entity as EntityName, columns, groupBy, sort });
    if (validationError) {
      return apiError(validationError);
    }

    const report = await prisma.savedReport.create({
      data: {
        name: name.trim(),
        entity,
        columns,
        filters: filters ? JSON.parse(JSON.stringify(filters)) : undefined,
        groupBy: groupBy || null,
        aggregates: aggregates ? JSON.parse(JSON.stringify(aggregates)) : undefined,
        sortField: sort?.field || null,
        sortDirection: sort?.direction || 'ASC',
        userId: user.id,
        orgId: user.orgId,
      },
    });

    return apiSuccess({ data: report }, 201);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError('Unauthorized', 401);

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return apiError('Report ID is required');

    const report = await prisma.savedReport.findUnique({ where: { id } });
    if (!report) return apiError('Report not found', 404);
    if (report.userId !== user.id) return apiError('Forbidden', 403);

    await prisma.savedReport.delete({ where: { id } });

    return apiSuccess({ message: 'Report deleted' });
  } catch (error) {
    return apiServerError(error);
  }
}
