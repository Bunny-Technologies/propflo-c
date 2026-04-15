import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const department = searchParams.get('department');
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = { isActive: true };
    if (projectId) where.projectId = projectId;
    if (department) where.department = department;
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
    ];

    const [data, total] = await prisma.$transaction([
      prisma.employee.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.employee.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name || !body.phone || !body.designation || !body.projectId) {
      return apiError('name, phone, designation and projectId are required');
    }
    const employee = await prisma.employee.create({
      data: {
        ...body,
        salary: body.salary ? BigInt(body.salary) : BigInt(0),
        joiningDate: body.joiningDate ? new Date(body.joiningDate) : null,
      },
    });
    return apiSuccess(employee, 201);
  } catch (error) { return apiServerError(error); }
}
