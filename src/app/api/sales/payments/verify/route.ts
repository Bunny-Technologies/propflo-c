import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { isRazorpayConfigured } from '@/lib/razorpay';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = body as {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    };

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return apiError('Missing required fields: razorpayOrderId, razorpayPaymentId, razorpaySignature');
    }

    if (isRazorpayConfigured()) {
      const secret = process.env.RAZORPAY_KEY_SECRET!;
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        return apiError('Payment signature verification failed', 400);
      }

      return apiSuccess({ verified: true, paymentId: razorpayPaymentId, live: true });
    }

    return apiSuccess({ verified: true, paymentId: razorpayPaymentId, live: false });
  } catch (error) {
    return apiServerError(error);
  }
}
