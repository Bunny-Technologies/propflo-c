import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get('employeeId');
    const date = searchParams.get('date');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: Record<string, unknown> = {};
    if (employeeId) where.employeeId = employeeId;
    if (date) where.date = new Date(date);

    const [data, total] = await prisma.$transaction([
      prisma.employeeAttendance.findMany({
        where,
        include: { employee: { select: { name: true, designation: true } } },
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.employeeAttendance.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.employeeId || !body.date) {
      return apiError('employeeId and date are required');
    }

    const attendance = await prisma.employeeAttendance.upsert({
      where: { employeeId_date: { employeeId: body.employeeId, date: new Date(body.date) } },
      update: {
        checkIn: body.checkIn ? new Date(body.checkIn) : undefined,
        checkOut: body.checkOut ? new Date(body.checkOut) : undefined,
        status: body.status,
        overtimeHours: body.overtimeHours,
      },
      create: {
        employeeId: body.employeeId,
        date: new Date(body.date),
        checkIn: body.checkIn ? new Date(body.checkIn) : null,
        checkOut: body.checkOut ? new Date(body.checkOut) : null,
        status: body.status || 'PRESENT',
        overtimeHours: body.overtimeHours || 0,
      },
    });

    return apiSuccess(attendance, 201);
  } catch (error) { return apiServerError(error); }
}
