import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return apiError('projectId is required');
    }

    const transactions = await prisma.escrowTransaction.findMany({
      where: { projectId },
      orderBy: { transactionDate: 'asc' },
    });

    let totalCollections = BigInt(0);
    let totalDeposits = BigInt(0);

    const withRunning = transactions.map((tx) => {
      totalCollections += tx.amount;
      if (tx.type === 'DEPOSIT') {
        totalDeposits += tx.amount;
      }
      return { ...tx, runningBalance: totalDeposits };
    });

    const target70 = (totalCollections * BigInt(70)) / BigInt(100);
    const shortfall = target70 > totalDeposits ? target70 - totalDeposits : BigInt(0);
    const percentDeposited =
      totalCollections > BigInt(0)
        ? Number((totalDeposits * BigInt(10000)) / totalCollections) / 100
        : 0;
    const isBelowThreshold = totalDeposits < target70 && totalCollections > BigInt(0);

    return apiSuccess({
      transactions: withRunning.reverse(),
      summary: {
        totalCollections: totalCollections.toString(),
        target70: target70.toString(),
        totalDeposits: totalDeposits.toString(),
        shortfall: shortfall.toString(),
        percentDeposited,
        isBelowThreshold,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, transactionDate, type, amount, reference, remarks } = body;

    if (!projectId || !transactionDate || !type || !amount) {
      return apiError('projectId, transactionDate, type, and amount are required');
    }

    const validTypes = ['DEPOSIT', 'WITHDRAWAL', 'COLLECTION'];
    if (!validTypes.includes(type)) {
      return apiError('type must be DEPOSIT, WITHDRAWAL, or COLLECTION');
    }

    const amountBigInt = BigInt(amount);

    const lastTx = await prisma.escrowTransaction.findFirst({
      where: { projectId },
      orderBy: { transactionDate: 'desc' },
    });

    const prevBalance = lastTx?.balance ?? BigInt(0);
    const newBalance =
      type === 'DEPOSIT'
        ? prevBalance + amountBigInt
        : type === 'WITHDRAWAL'
          ? prevBalance - amountBigInt
          : prevBalance;

    const transaction = await prisma.escrowTransaction.create({
      data: {
        projectId,
        transactionDate: new Date(transactionDate),
        type,
        amount: amountBigInt,
        reference: reference || null,
        balance: newBalance,
        remarks: remarks || null,
      },
    });

    return apiSuccess(transaction, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
