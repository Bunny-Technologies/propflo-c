import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { isRazorpayConfigured } from '@/lib/razorpay';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    if (isRazorpayConfigured()) {
      const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
      if (!webhookSecret) {
        return apiError('Webhook secret not configured', 500);
      }

      if (!signature) {
        return apiError('Missing x-razorpay-signature header', 400);
      }

      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');

      if (expectedSignature !== signature) {
        return apiError('Webhook signature verification failed', 400);
      }
    }

    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: { entity?: { id?: string; order_id?: string; status?: string } };
      };
    };
    const event = payload.event;

    switch (event) {
      case 'payment.captured': {
        const payment = payload.payload?.payment?.entity;
        if (payment) {
          console.log(`Payment captured: ${payment.id}, order: ${payment.order_id}`);
        }
        break;
      }
      case 'payment.failed': {
        const payment = payload.payload?.payment?.entity;
        if (payment) {
          console.log(`Payment failed: ${payment.id}, order: ${payment.order_id}`);
        }
        break;
      }
      default:
        console.log(`Unhandled webhook event: ${event}`);
    }

    return apiSuccess({ received: true });
  } catch (error) {
    return apiServerError(error);
  }
}
