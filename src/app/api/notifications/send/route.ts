import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { sendPushNotification, isPushConfigured } from '@/lib/push';

export async function POST(request: NextRequest) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body: unknown = await request.json();

  if (
    !body ||
    typeof body !== 'object' ||
    !('userId' in body) ||
    !('title' in body) ||
    !('body' in body)
  ) {
    return NextResponse.json(
      { error: 'userId, title and body are required' },
      { status: 400 },
    );
  }

  const { userId, title, body: notifBody, link, type } = body as {
    userId: string;
    title: string;
    body: string;
    link?: string;
    type?: string;
  };

  const notification = await prisma.notification.create({
    data: {
      userId,
      type: type || 'GENERAL',
      title,
      body: notifBody,
      link: link || null,
    },
  });

  let pushResult: { success: boolean; sent: number; failed: number; error?: string } | null = null;

  if (isPushConfigured()) {
    pushResult = await sendPushNotification(userId, title, notifBody, link);
  }

  return NextResponse.json({
    notification,
    push: pushResult ?? { success: false, error: 'Push not configured' },
  }, { status: 201 });
}
