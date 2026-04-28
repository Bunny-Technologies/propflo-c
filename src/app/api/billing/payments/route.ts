import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

const createPaymentSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
  milestoneId: z.string().optional().nullable(),
  amount: z.number().int().positive('Amount must be positive'),
  method: z.enum(['RAZORPAY', 'BANK_TRANSFER', 'CHEQUE', 'DD', 'CASH', 'UPI']),
  status: z.enum(['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED']).optional(),
  razorpayOrderId: z.string().optional().nullable(),
  razorpayPaymentId: z.string().optional().nullable(),
  razorpaySignature: z.string().optional().nullable(),
  reference: z.string().optional().nullable(),
  bankName: z.string().optional().nullable(),
  paymentDate: z.string().optional().nullable(),
  receiptNumber: z.string().optional().nullable(),
  receiptUrl: z.string().optional().nullable(),
  remarks: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get('bookingId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (bookingId) where.bookingId = bookingId;
    if (status) where.status = status;

    const [data, total] = await prisma.$transaction([
      prisma.payment.findMany({
        where,
        include: {
          booking: { select: { bookingNumber: true, customerName: true } },
          milestone: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.payment.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }
    const { amount, ...rest } = parsed.data;
    const payment = await prisma.payment.create({ data: { ...rest, amount: BigInt(amount) } });
    return apiSuccess(payment, 201);
  } catch (error) { return apiServerError(error); }
}
