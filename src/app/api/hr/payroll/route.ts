import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { withAuth, ROLE_GROUPS } from '@/lib/api-auth';

export const GET = withAuth(async (req, _ctx) => {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month') ? Number(searchParams.get('month')) : null;
    const year = searchParams.get('year') ? Number(searchParams.get('year')) : null;
    const projectId = searchParams.get('projectId');
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || '50')));

    const where: Record<string, unknown> = {};
    if (month) where.month = month;
    if (year) where.year = year;
    if (projectId) where.employee = { projectId };

    const [records, total] = await Promise.all([
      prisma.payrollRecord.findMany({
        where,
        include: { employee: true },
        orderBy: [{ employee: { name: 'asc' } }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.payrollRecord.count({ where }),
    ]);

    return apiSuccess({
      data: records,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return apiServerError(error);
  }
}, ROLE_GROUPS.MANAGEMENT);

function daysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

function sundaysInMonth(month: number, year: number): number {
  let count = 0;
  const total = daysInMonth(month, year);
  for (let d = 1; d <= total; d++) {
    if (new Date(year, month - 1, d).getDay() === 0) count++;
  }
  return count;
}

const CONVEYANCE_PAISE = BigInt(160000);
const OT_RATE_PAISE = BigInt(10000);
const PT_PAISE = BigInt(20000);
const PF_BASIC_CEILING = BigInt(1500000);
const ESI_GROSS_CEILING = BigInt(2100000);
const TDS_ANNUAL_EXEMPT = BigInt(500000_00);

export const POST = withAuth(async (req, _ctx) => {
  try {
    const body = await req.json() as { month?: number; year?: number; projectId?: string };
    const { month, year, projectId } = body;

    if (!month || !year || !projectId) {
      return apiError('month, year, and projectId are required');
    }
    if (month < 1 || month > 12) return apiError('month must be 1–12');

    const employees = await prisma.employee.findMany({
      where: { projectId, isActive: true },
    });

    if (employees.length === 0) {
      return apiError('No active employees found for this project');
    }

    const totalCalendarDays = daysInMonth(month, year);
    const sundays = sundaysInMonth(month, year);
    const totalWorkingDays = totalCalendarDays - sundays;

    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);

    const results = [];

    for (const emp of employees) {
      const attendance = await prisma.employeeAttendance.findMany({
        where: {
          employeeId: emp.id,
          date: { gte: monthStart, lte: monthEnd },
        },
      });

      let presentDays = 0;
      let absentDays = 0;
      let leaveDays = 0;
      let totalOTHours = 0;

      for (const rec of attendance) {
        switch (rec.status) {
          case 'PRESENT':
            presentDays += 1;
            break;
          case 'HALF_DAY':
            presentDays += 0.5;
            break;
          case 'ABSENT':
            absentDays += 1;
            break;
          case 'LEAVE':
            leaveDays += 1;
            break;
        }
        totalOTHours += rec.overtimeHours;
      }

      const monthlySalary = Number(emp.salary);
      const basicNum = totalWorkingDays > 0
        ? Math.round((monthlySalary / totalWorkingDays) * presentDays)
        : 0;

      const daNum = Math.round(basicNum * 0.10);
      const hraNum = Math.round(basicNum * 0.40);
      const convNum = Number(CONVEYANCE_PAISE);
      const otAmountNum = Math.round(totalOTHours * Number(OT_RATE_PAISE));
      const grossNum = basicNum + daNum + hraNum + convNum + otAmountNum;

      const pfEmpNum = BigInt(basicNum) <= PF_BASIC_CEILING
        ? Math.round(basicNum * 0.12) : 0;
      const pfErNum = pfEmpNum;

      const esiEmpNum = BigInt(grossNum) <= ESI_GROSS_CEILING
        ? Math.round(grossNum * 0.0075) : 0;
      const esiErNum = BigInt(grossNum) <= ESI_GROSS_CEILING
        ? Math.round(grossNum * 0.0325) : 0;

      const ptNum = Number(PT_PAISE);

      const annualGross = BigInt(grossNum) * BigInt(12);
      const tdsNum = annualGross < TDS_ANNUAL_EXEMPT ? 0 : 0;

      const totalDeductionsNum = pfEmpNum + esiEmpNum + ptNum + tdsNum;
      const netNum = grossNum - totalDeductionsNum;

      const record = await prisma.payrollRecord.upsert({
        where: {
          employeeId_month_year: {
            employeeId: emp.id,
            month,
            year,
          },
        },
        create: {
          employeeId: emp.id,
          month,
          year,
          basicSalary: BigInt(basicNum),
          da: BigInt(daNum),
          hra: BigInt(hraNum),
          conveyance: CONVEYANCE_PAISE,
          otHours: totalOTHours,
          otRate: OT_RATE_PAISE,
          otAmount: BigInt(otAmountNum),
          grossEarnings: BigInt(grossNum),
          pfEmployee: BigInt(pfEmpNum),
          pfEmployer: BigInt(pfErNum),
          esiEmployee: BigInt(esiEmpNum),
          esiEmployer: BigInt(esiErNum),
          professionalTax: PT_PAISE,
          tds: BigInt(tdsNum),
          otherDeductions: BigInt(0),
          totalDeductions: BigInt(totalDeductionsNum),
          netPayable: BigInt(netNum),
          daysPresent: Math.round(presentDays),
          daysAbsent: absentDays,
          daysLeave: leaveDays,
          status: 'DRAFT',
        },
        update: {
          basicSalary: BigInt(basicNum),
          da: BigInt(daNum),
          hra: BigInt(hraNum),
          conveyance: CONVEYANCE_PAISE,
          otHours: totalOTHours,
          otRate: OT_RATE_PAISE,
          otAmount: BigInt(otAmountNum),
          grossEarnings: BigInt(grossNum),
          pfEmployee: BigInt(pfEmpNum),
          pfEmployer: BigInt(pfErNum),
          esiEmployee: BigInt(esiEmpNum),
          esiEmployer: BigInt(esiErNum),
          professionalTax: PT_PAISE,
          tds: BigInt(tdsNum),
          totalDeductions: BigInt(totalDeductionsNum),
          netPayable: BigInt(netNum),
          daysPresent: Math.round(presentDays),
          daysAbsent: absentDays,
          daysLeave: leaveDays,
        },
        include: { employee: true },
      });

      results.push(record);
    }

    return apiSuccess({
      data: results,
      message: `Payroll generated for ${results.length} employees`,
    });
  } catch (error) {
    return apiServerError(error);
  }
}, ROLE_GROUPS.MANAGEMENT);

export const PATCH = withAuth(async (req, _ctx) => {
  try {
    const body = await req.json() as {
      action: string;
      month?: number;
      year?: number;
      projectId?: string;
      paymentRef?: string;
      ids?: string[];
    };

    const { action, month, year, projectId, paymentRef, ids } = body;

    if (!action) return apiError('action is required');

    const where: Record<string, unknown> = {};
    if (ids && ids.length > 0) {
      where.id = { in: ids };
    } else if (month && year) {
      where.month = month;
      where.year = year;
      if (projectId) where.employee = { projectId };
    } else {
      return apiError('Provide ids[] or month+year to target records');
    }

    if (action === 'approve') {
      where.status = 'DRAFT';
      const result = await prisma.payrollRecord.updateMany({
        where,
        data: { status: 'APPROVED' },
      });
      return apiSuccess({ updated: result.count, message: `${result.count} records approved` });
    }

    if (action === 'markPaid') {
      where.status = 'APPROVED';
      const result = await prisma.payrollRecord.updateMany({
        where,
        data: {
          status: 'PAID',
          paidAt: new Date(),
          ...(paymentRef ? { paymentRef } : {}),
        },
      });
      return apiSuccess({ updated: result.count, message: `${result.count} records marked paid` });
    }

    return apiError('Invalid action. Use "approve" or "markPaid"');
  } catch (error) {
    return apiServerError(error);
  }
}, ROLE_GROUPS.MANAGEMENT);
