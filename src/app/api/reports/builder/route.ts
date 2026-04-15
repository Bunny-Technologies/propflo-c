import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { getCurrentUser } from '@/lib/auth';
import {
  isValidEntity,
  isWhitelistedField,
  ENTITY_CONFIGS,
  type EntityName,
  type ReportFilter,
  type ReportAggregate,
  type ReportSort,
  type FieldConfig,
} from '@/lib/report-entities';

interface BuilderRequestBody {
  entity: string;
  columns: string[];
  filters?: ReportFilter[];
  groupBy?: string;
  aggregates?: ReportAggregate[];
  sort?: ReportSort;
}

function getPrismaFieldName(entity: EntityName, field: string): string {
  const config = ENTITY_CONFIGS[entity].fields[field];
  if (!config) return field;
  if (entity === 'Bookings' && field === 'unitNumber') return field;
  if (entity === 'Bookings' && field === 'paidAmount') return field;
  return config.prismaField || field;
}

function getFieldConfig(entity: EntityName, field: string): FieldConfig | undefined {
  return ENTITY_CONFIGS[entity].fields[field];
}

function castFilterValue(
  config: FieldConfig,
  value: string
): string | number | boolean | Date {
  switch (config.type) {
    case 'number':
      return Number(value);
    case 'boolean':
      return value === 'true';
    case 'date':
      return new Date(value);
    default:
      return value;
  }
}

function buildWhereClause(
  entity: EntityName,
  filters: ReportFilter[],
  scopeWhere: Record<string, unknown>
): Record<string, unknown> {
  const where: Record<string, unknown> = { ...scopeWhere };

  for (const filter of filters) {
    if (!isWhitelistedField(entity, filter.field)) continue;

    const config = getFieldConfig(entity, filter.field);
    if (!config) continue;

    if (entity === 'Bookings' && filter.field === 'unitNumber') {
      if (filter.operator === 'equals') {
        where.unit = { unitNumber: filter.value };
      } else if (filter.operator === 'contains') {
        where.unit = { unitNumber: { contains: filter.value, mode: 'insensitive' } };
      }
      continue;
    }

    const prismaField = getPrismaFieldName(entity, filter.field);
    if (prismaField === 'paidAmount' && entity === 'Bookings') continue;

    const castedValue = castFilterValue(config, filter.value);

    switch (filter.operator) {
      case 'equals':
        where[prismaField] = castedValue;
        break;
      case 'contains':
        where[prismaField] = { contains: filter.value, mode: 'insensitive' };
        break;
      case 'gt':
        where[prismaField] = { gt: castedValue };
        break;
      case 'lt':
        where[prismaField] = { lt: castedValue };
        break;
      case 'between': {
        if (!filter.valueTo) break;
        const castedTo = castFilterValue(config, filter.valueTo);
        where[prismaField] = { gte: castedValue, lte: castedTo };
        break;
      }
    }
  }

  return where;
}

function buildSelect(
  entity: EntityName,
  columns: string[]
): Record<string, unknown> {
  const select: Record<string, unknown> = {};

  for (const col of columns) {
    if (!isWhitelistedField(entity, col)) continue;

    if (entity === 'Bookings' && col === 'unitNumber') {
      select.unit = { select: { unitNumber: true } };
      continue;
    }
    if (entity === 'Bookings' && col === 'paidAmount') {
      select.milestones = { select: { paidAmount: true } };
      continue;
    }

    const prismaField = getPrismaFieldName(entity, col);
    select[prismaField] = true;
  }

  return select;
}

function buildOrderBy(
  entity: EntityName,
  sort?: ReportSort
): Record<string, string> | undefined {
  if (!sort || !isWhitelistedField(entity, sort.field)) return undefined;
  if (entity === 'Bookings' && (sort.field === 'unitNumber' || sort.field === 'paidAmount')) {
    return undefined;
  }
  const prismaField = getPrismaFieldName(entity, sort.field);
  return { [prismaField]: sort.direction === 'DESC' ? 'desc' : 'asc' };
}

function transformBookingRows(
  rows: Record<string, unknown>[],
  columns: string[]
): Record<string, unknown>[] {
  return rows.map((row) => {
    const transformed: Record<string, unknown> = { ...row };

    if (columns.includes('unitNumber') && row.unit) {
      const unit = row.unit as { unitNumber: string };
      transformed.unitNumber = unit.unitNumber;
      delete transformed.unit;
    }

    if (columns.includes('paidAmount') && row.milestones) {
      const milestones = row.milestones as { paidAmount: bigint }[];
      transformed.paidAmount = milestones.reduce(
        (sum, m) => sum + BigInt(m.paidAmount),
        BigInt(0)
      );
      delete transformed.milestones;
    }

    if (columns.includes('bookingDate') && row.createdAt) {
      transformed.bookingDate = row.createdAt;
      if (!columns.includes('createdAt')) {
        delete transformed.createdAt;
      }
    }

    return transformed;
  });
}

function transformPaymentRows(
  rows: Record<string, unknown>[],
  columns: string[]
): Record<string, unknown>[] {
  return rows.map((row) => {
    const transformed: Record<string, unknown> = { ...row };
    if (columns.includes('milestoneName') && row.name !== undefined) {
      transformed.milestoneName = row.name;
      delete transformed.name;
    }
    return transformed;
  });
}

async function getScopeWhere(
  entity: EntityName,
  orgId: string
): Promise<Record<string, unknown>> {
  const config = ENTITY_CONFIGS[entity];

  if (config.scopeField === 'orgId') {
    return { orgId };
  }

  const projects = await prisma.project.findMany({
    where: { orgId },
    select: { id: true },
  });
  const projectIds = projects.map((p) => p.id);

  if (config.scopeField === 'projectId') {
    return { projectId: { in: projectIds } };
  }

  if (entity === 'Units') {
    return { tower: { projectId: { in: projectIds } } };
  }
  if (entity === 'Payments') {
    return { booking: { projectId: { in: projectIds } } };
  }

  return {};
}

type PrismaModelDelegate = {
  findMany: (args: Record<string, unknown>) => Promise<Record<string, unknown>[]>;
  groupBy: (args: Record<string, unknown>) => Promise<Record<string, unknown>[]>;
};

function getPrismaDelegate(model: string): PrismaModelDelegate {
  const delegates: Record<string, PrismaModelDelegate> = {
    lead: prisma.lead as unknown as PrismaModelDelegate,
    booking: prisma.booking as unknown as PrismaModelDelegate,
    unit: prisma.unit as unknown as PrismaModelDelegate,
    vendor: prisma.vendor as unknown as PrismaModelDelegate,
    paymentMilestone: prisma.paymentMilestone as unknown as PrismaModelDelegate,
    helpdeskTicket: prisma.helpdeskTicket as unknown as PrismaModelDelegate,
    maintenanceBill: prisma.maintenanceBill as unknown as PrismaModelDelegate,
    employee: prisma.employee as unknown as PrismaModelDelegate,
  };
  return delegates[model];
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError('Unauthorized', 401);

    const body = (await request.json()) as BuilderRequestBody;
    const { entity, columns, filters = [], groupBy, aggregates = [], sort } = body;

    if (!entity || !isValidEntity(entity)) {
      return apiError('Invalid entity');
    }
    if (!columns || columns.length === 0) {
      return apiError('At least one column is required');
    }

    const invalidColumns = columns.filter((c) => !isWhitelistedField(entity, c));
    if (invalidColumns.length > 0) {
      return apiError(`Invalid columns: ${invalidColumns.join(', ')}`);
    }

    if (groupBy && !isWhitelistedField(entity, groupBy)) {
      return apiError(`Invalid groupBy field: ${groupBy}`);
    }

    for (const agg of aggregates) {
      if (!isWhitelistedField(entity, agg.field)) {
        return apiError(`Invalid aggregate field: ${agg.field}`);
      }
    }

    if (sort && !isWhitelistedField(entity, sort.field)) {
      return apiError(`Invalid sort field: ${sort.field}`);
    }

    for (const f of filters) {
      if (!isWhitelistedField(entity, f.field)) {
        return apiError(`Invalid filter field: ${f.field}`);
      }
    }

    const scopeWhere = await getScopeWhere(entity, user.orgId);
    const entityConfig = ENTITY_CONFIGS[entity];
    const delegate = getPrismaDelegate(entityConfig.prismaModel);

    if (groupBy) {
      const groupByPrismaField = getPrismaFieldName(entity, groupBy);
      const groupByArgs: Record<string, unknown> = {
        by: [groupByPrismaField],
        where: buildWhereClause(entity, filters, scopeWhere),
        _count: true,
      };

      for (const agg of aggregates) {
        const aggPrismaField = getPrismaFieldName(entity, agg.field);
        if (agg.function === 'sum') {
          groupByArgs._sum = {
            ...(groupByArgs._sum as Record<string, boolean> | undefined),
            [aggPrismaField]: true,
          };
        }
        if (agg.function === 'average') {
          groupByArgs._avg = {
            ...(groupByArgs._avg as Record<string, boolean> | undefined),
            [aggPrismaField]: true,
          };
        }
      }

      const groupedData = await delegate.groupBy(groupByArgs);

      const transformedGrouped = groupedData.map((row) => {
        const transformed: Record<string, unknown> = { ...row };
        if (groupBy !== groupByPrismaField) {
          transformed[groupBy] = row[groupByPrismaField];
          delete transformed[groupByPrismaField];
        }
        return transformed;
      });

      return apiSuccess({ data: transformedGrouped, grouped: true });
    }

    const select = buildSelect(entity, columns);
    const where = buildWhereClause(entity, filters, scopeWhere);
    const orderBy = buildOrderBy(entity, sort);

    const queryArgs: Record<string, unknown> = {
      select: Object.keys(select).length > 0 ? select : undefined,
      where,
      take: 20,
    };

    if (orderBy) {
      queryArgs.orderBy = orderBy;
    }

    let results = await delegate.findMany(queryArgs);

    if (entity === 'Bookings') {
      results = transformBookingRows(results, columns);
    }
    if (entity === 'Payments') {
      results = transformPaymentRows(results, columns);
    }

    return apiSuccess({ data: results, grouped: false });
  } catch (error) {
    return apiServerError(error);
  }
}
