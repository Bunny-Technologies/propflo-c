import { NextRequest } from 'next/server';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { isRazorpayConfigured, getRazorpayInstance, getRazorpayKeyId } from '@/lib/razorpay';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, currency = 'INR', bookingId, notes } = body as {
      amount: number;
      currency?: string;
      bookingId?: string;
      notes?: Record<string, string>;
    };

    if (!amount || amount <= 0) {
      return apiError('Amount must be a positive number');
    }

    if (isRazorpayConfigured()) {
      const razorpay = getRazorpayInstance()!;
      const order = await razorpay.orders.create({
        amount,
        currency,
        notes: {
          ...notes,
          ...(bookingId ? { bookingId } : {}),
        },
      });

      return apiSuccess({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: getRazorpayKeyId(),
        live: true,
      }, 201);
    }

    return apiSuccess({
      orderId: `order_mock_${Date.now()}`,
      amount,
      currency,
      keyId: null,
      live: false,
    }, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
