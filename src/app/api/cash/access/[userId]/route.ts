import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { logCashAction } from '@/lib/cash-auth';

const ADMIN_ROLES = ['SUPER_ADMIN', 'ORG_ADMIN'];
const PIN_REGEX = /^\d{6}$/;

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    const { userId } = await params;
    const caller = await getCurrentUser();
    if (!caller) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!ADMIN_ROLES.includes(caller.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const grant = await prisma.cashAccessGrant.findUnique({
      where: { userId },
    });

    if (!grant) {
      return NextResponse.json({ error: 'Grant not found' }, { status: 404 });
    }

    if (grant.orgId !== caller.orgId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!grant.isActive) {
      return NextResponse.json({ error: 'Grant already revoked' }, { status: 400 });
    }

    await prisma.cashAccessGrant.update({
      where: { userId },
      data: {
        isActive: false,
        revokedAt: new Date(),
        revokedById: caller.id,
      },
    });

    await logCashAction(
      caller.orgId,
      caller.id,
      'ACCESS_REVOKED',
      grant.id,
      `Revoked cash access for user ${userId}`,
      _request.headers.get('x-forwarded-for') ?? undefined,
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cash access revoke error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    const { userId } = await params;
    const caller = await getCurrentUser();
    if (!caller) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!ADMIN_ROLES.includes(caller.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { newPin } = body as { newPin?: string };

    if (!newPin || !PIN_REGEX.test(newPin)) {
      return NextResponse.json(
        { error: 'New PIN must be exactly 6 digits' },
        { status: 400 },
      );
    }

    const grant = await prisma.cashAccessGrant.findUnique({
      where: { userId },
    });

    if (!grant) {
      return NextResponse.json({ error: 'Grant not found' }, { status: 404 });
    }

    if (grant.orgId !== caller.orgId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!grant.isActive) {
      return NextResponse.json({ error: 'Grant is not active' }, { status: 400 });
    }

    const pinHash = await bcrypt.hash(newPin, 12);

    await prisma.cashAccessGrant.update({
      where: { userId },
      data: {
        pinHash,
        pinFailures: 0,
        pinLockedUntil: null,
      },
    });

    await logCashAction(
      caller.orgId,
      caller.id,
      'PIN_CHANGED',
      grant.id,
      `PIN changed for user ${userId}`,
      request.headers.get('x-forwarded-for') ?? undefined,
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cash PIN change error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
