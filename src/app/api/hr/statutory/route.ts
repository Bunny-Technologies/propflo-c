import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');
    const year = searchParams.get('year');

    if (!orgId) return apiError('orgId is required');

    const where: Record<string, unknown> = { orgId };
    if (year) where.year = parseInt(year);

    const data = await prisma.statutoryRemittance.findMany({
      where,
      orderBy: [{ year: 'desc' }, { month: 'desc' }, { type: 'asc' }],
    });

    return apiSuccess({ data });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orgId, month, year, type, employeeContribution, employerContribution, challanNumber, depositDate, bankName } = body;

    if (!orgId || !month || !year || !type) {
      return apiError('orgId, month, year, and type are required');
    }

    const empContrib = BigInt(employeeContribution || 0);
    const emplerContrib = BigInt(employerContribution || 0);
    const totalAmount = empContrib + emplerContrib;

    const remittance = await prisma.statutoryRemittance.upsert({
      where: { orgId_month_year_type: { orgId, month: parseInt(month), year: parseInt(year), type } },
      create: {
        orgId,
        month: parseInt(month),
        year: parseInt(year),
        type,
        employeeContribution: empContrib,
        employerContribution: emplerContrib,
        totalAmount,
        challanNumber,
        depositDate: depositDate ? new Date(depositDate) : null,
        bankName,
        status: challanNumber ? 'DEPOSITED' : 'PENDING',
      },
      update: {
        employeeContribution: empContrib,
        employerContribution: emplerContrib,
        totalAmount,
        challanNumber,
        depositDate: depositDate ? new Date(depositDate) : null,
        bankName,
        status: challanNumber ? 'DEPOSITED' : 'PENDING',
      },
    });

    return apiSuccess(remittance);
  } catch (error) {
    return apiServerError(error);
  }
}
