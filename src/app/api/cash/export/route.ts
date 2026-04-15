import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth-utils';
import { hasCashAccess, logCashAction } from '@/lib/cash-auth';
import { apiError, apiUnauthorized, apiForbidden, apiServerError } from '@/lib/api-error';

function formatPaiseToCurrency(paise: bigint): string {
  const rupees = Number(paise) / 100;
  return rupees.toFixed(2);
}

function escapeCsvField(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

interface ExportBody {
  startDate?: string;
  endDate?: string;
  format?: string;
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('neev-token')?.value;
    if (!token) return apiUnauthorized();

    const payload = await verifyToken(token);

    const access = await hasCashAccess(payload.userId);
    if (!access.hasAccess) return apiForbidden();

    const body = (await request.json()) as ExportBody;

    if (body.format && body.format !== 'csv') {
      return apiError('Only CSV format is currently supported');
    }

    const where: Record<string, unknown> = {
      orgId: payload.orgId,
      isDeleted: false,
    };

    if (body.startDate || body.endDate) {
      const dateFilter: Record<string, Date> = {};
      if (body.startDate) dateFilter.gte = new Date(body.startDate);
      if (body.endDate) dateFilter.lte = new Date(body.endDate);
      where.transactionDate = dateFilter;
    }

    const entries = await prisma.cashLedger.findMany({
      where,
      orderBy: { transactionDate: 'asc' },
    });

    const headers = [
      'Date',
      'Type',
      'Category',
      'Party Name',
      'Party Phone',
      'Description',
      'Cash In (₹)',
      'Cash Out (₹)',
      'Running Balance (₹)',
      'Reference',
      'Witness',
      'Approved',
      'Formalized',
      'Formal Ref',
      'Notes',
    ];

    const rows = entries.map((entry) => [
      entry.transactionDate.toISOString().split('T')[0],
      entry.type,
      entry.category,
      escapeCsvField(entry.partyName),
      entry.partyPhone ?? '',
      escapeCsvField(entry.description),
      formatPaiseToCurrency(entry.cashIn),
      formatPaiseToCurrency(entry.cashOut),
      formatPaiseToCurrency(entry.runningBalance),
      entry.reference ?? '',
      entry.witnessName ?? '',
      entry.isApproved ? 'Yes' : 'No',
      entry.isFormalised ? 'Yes' : 'No',
      entry.formalEntryRef ?? '',
      escapeCsvField(entry.notes ?? ''),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const ip = request.headers.get('x-forwarded-for') ?? undefined;
    await logCashAction(
      payload.orgId,
      payload.userId,
      'EXPORT_DOWNLOADED',
      undefined,
      JSON.stringify({
        startDate: body.startDate,
        endDate: body.endDate,
        entryCount: entries.length,
      }),
      ip,
    );

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="cash-ledger-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
