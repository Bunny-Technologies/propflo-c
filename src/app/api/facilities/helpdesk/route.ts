import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const SLA_HOURS: Record<string, number> = {
  URGENT: 2,
  HIGH: 4,
  MEDIUM: 24,
  LOW: 48,
};

async function markBreachedTickets() {
  await prisma.helpdeskTicket.updateMany({
    where: {
      slaDueAt: { lt: new Date() },
      slaBreached: false,
      status: { notIn: ['RESOLVED', 'CLOSED'] },
    },
    data: { slaBreached: true },
  });
}

export async function GET(request: NextRequest) {
  try {
    await markBreachedTickets();

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const category = searchParams.get('category');
    const assignedToId = searchParams.get('assignedToId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;
    if (assignedToId) where.assignedToId = assignedToId;

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [data, total, recurringGroups] = await prisma.$transaction([
      prisma.helpdeskTicket.findMany({
        where,
        include: {
          resident: { select: { name: true, unitId: true, unit: { select: { unitNumber: true } } } },
          assignedTo: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.helpdeskTicket.count({ where }),
      prisma.helpdeskTicket.groupBy({
        by: ['category', 'residentId'],
        orderBy: { category: 'asc' },
        where: {
          ...(projectId ? { projectId } : {}),
          createdAt: { gte: thirtyDaysAgo },
          residentId: { not: null },
        },
        _count: { id: true },
        having: { id: { _count: { gte: 3 } } },
      }),
    ]);

    const recurringKeys = new Set(
      recurringGroups.map((g) => `${g.category}:${g.residentId}`)
    );

    const enrichedData = data.map((ticket) => ({
      ...ticket,
      isRecurring: ticket.residentId
        ? recurringKeys.has(`${ticket.category}:${ticket.residentId}`)
        : false,
    }));

    return apiSuccess({
      data: enrichedData,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.projectId || !body.category || !body.subject || !body.description || !body.createdById) {
      return apiError('projectId, category, subject, description and createdById are required');
    }

    const priority = body.priority || 'MEDIUM';
    const slaHours = SLA_HOURS[priority] ?? 24;
    const slaDueAt = new Date(Date.now() + slaHours * 60 * 60 * 1000);

    const lastTicket = await prisma.helpdeskTicket.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { ticketNumber: true },
    });

    let sequence = 1;
    if (lastTicket) {
      const parts = lastTicket.ticketNumber.split('-');
      sequence = parseInt(parts[parts.length - 1]) + 1;
    }

    const currentYear = new Date().getFullYear();
    const ticketNumber = `HD-${currentYear}-${String(sequence).padStart(4, '0')}`;

    const ticket = await prisma.helpdeskTicket.create({
      data: {
        ticketNumber,
        projectId: body.projectId,
        residentId: body.residentId,
        tenantId: body.tenantId,
        createdById: body.createdById,
        category: body.category,
        priority,
        subject: body.subject,
        description: body.description,
        photoUrl: body.photoUrl,
        location: body.location,
        assetId: body.assetId,
        slaDueAt,
      },
    });

    return apiSuccess(ticket, 201);
  } catch (error) { return apiServerError(error); }
}
