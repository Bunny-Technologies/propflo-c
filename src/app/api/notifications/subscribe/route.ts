import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { getVapidPublicKey, isPushConfigured } from '@/lib/push';

export async function GET() {
  const vapidKey = getVapidPublicKey();
  return NextResponse.json({
    configured: isPushConfigured(),
    vapidPublicKey: vapidKey,
  });
}

export async function POST(request: NextRequest) {
  if (!isPushConfigured()) {
    return NextResponse.json(
      { error: 'Push notifications not configured' },
      { status: 503 },
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: unknown = await request.json();

  if (
    !body ||
    typeof body !== 'object' ||
    !('endpoint' in body) ||
    !('keys' in body)
  ) {
    return NextResponse.json(
      { error: 'Invalid subscription: endpoint and keys required' },
      { status: 400 },
    );
  }

  const { endpoint, keys } = body as {
    endpoint: string;
    keys: { p256dh: string; auth: string };
  };

  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    return NextResponse.json(
      { error: 'Invalid subscription: endpoint, p256dh and auth required' },
      { status: 400 },
    );
  }

  const subscription = await prisma.pushSubscription.upsert({
    where: {
      userId_endpoint: { userId: user.id, endpoint },
    },
    update: {
      p256dh: keys.p256dh,
      auth: keys.auth,
    },
    create: {
      userId: user.id,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
    },
  });

  return NextResponse.json({ success: true, id: subscription.id }, { status: 201 });
}
