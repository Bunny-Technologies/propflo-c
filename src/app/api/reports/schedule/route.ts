import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const VALID_FREQUENCIES = ['DAILY', 'WEEKLY', 'MONTHLY'] as const;
const VALID_REPORT_TYPES = [
  'SALES_SUMMARY',
  'COLLECTION_SUMMARY',
  'TICKET_SUMMARY',
  'CONSTRUCTION_PROGRESS',
] as const;

function computeNextSendAt(frequency: string, from?: Date): Date {
  const base = from ?? new Date();
  const next = new Date(base);

  switch (frequency) {
    case 'DAILY':
      next.setUTCDate(next.getUTCDate() + 1);
      next.setUTCHours(2, 30, 0, 0); // 8 AM IST = 02:30 UTC
      break;
    case 'WEEKLY': {
      const daysUntilMonday = ((8 - next.getUTCDay()) % 7) || 7;
      next.setUTCDate(next.getUTCDate() + daysUntilMonday);
      next.setUTCHours(2, 30, 0, 0);
      break;
    }
    case 'MONTHLY':
      next.setUTCMonth(next.getUTCMonth() + 1, 1);
      next.setUTCHours(2, 30, 0, 0);
      break;
    default:
      next.setUTCDate(next.getUTCDate() + 1);
      next.setUTCHours(2, 30, 0, 0);
  }

  return next;
}

export async function GET() {
  try {
    const reports = await prisma.scheduledReport.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return apiSuccess({ data: reports });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, reportType, frequency, recipients, projectId } = body as {
      name?: string;
      reportType?: string;
      frequency?: string;
      recipients?: string[];
      projectId?: string;
    };

    if (!name?.trim()) return apiError('name is required');
    if (!reportType || !VALID_REPORT_TYPES.includes(reportType as (typeof VALID_REPORT_TYPES)[number])) {
      return apiError(`reportType must be one of: ${VALID_REPORT_TYPES.join(', ')}`);
    }
    if (!frequency || !VALID_FREQUENCIES.includes(frequency as (typeof VALID_FREQUENCIES)[number])) {
      return apiError(`frequency must be one of: ${VALID_FREQUENCIES.join(', ')}`);
    }
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return apiError('At least one recipient email is required');
    }

    const nextSendAt = computeNextSendAt(frequency);

    const report = await prisma.scheduledReport.create({
      data: {
        name: name.trim(),
        reportType,
        frequency,
        recipients,
        projectId: projectId || null,
        nextSendAt,
      },
    });

    return apiSuccess({ data: report }, 201);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, isActive, recipients, frequency } = body as {
      id?: string;
      isActive?: boolean;
      recipients?: string[];
      frequency?: string;
    };

    if (!id) return apiError('id is required');

    const existing = await prisma.scheduledReport.findUnique({ where: { id } });
    if (!existing) return apiError('Scheduled report not found', 404);

    const updateData: Record<string, unknown> = {};

    if (typeof isActive === 'boolean') updateData.isActive = isActive;
    if (recipients && Array.isArray(recipients)) updateData.recipients = recipients;
    if (frequency) {
      if (!VALID_FREQUENCIES.includes(frequency as (typeof VALID_FREQUENCIES)[number])) {
        return apiError(`frequency must be one of: ${VALID_FREQUENCIES.join(', ')}`);
      }
      updateData.frequency = frequency;
      updateData.nextSendAt = computeNextSendAt(frequency);
    }

    const updated = await prisma.scheduledReport.update({
      where: { id },
      data: updateData,
    });

    return apiSuccess({ data: updated });
  } catch (error) {
    return apiServerError(error);
  }
}
