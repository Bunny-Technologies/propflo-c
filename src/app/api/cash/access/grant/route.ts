import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { logCashAction } from '@/lib/cash-auth';

const ADMIN_ROLES = ['SUPER_ADMIN', 'ORG_ADMIN'];
const MAX_GRANTS_PER_ORG = 3;
const PIN_REGEX = /^\d{6}$/;

export async function POST(request: NextRequest) {
  try {
    const caller = await getCurrentUser();
    if (!caller) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!ADMIN_ROLES.includes(caller.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { userId, permission, pin } = body as {
      userId?: string;
      permission?: string;
      pin?: string;
    };

    if (!userId || !permission || !pin) {
      return NextResponse.json(
        { error: 'userId, permission, and pin are required' },
        { status: 400 },
      );
    }

    if (!['FULL_ACCESS', 'VIEW_ONLY', 'APPROVE_ONLY'].includes(permission)) {
      return NextResponse.json(
        { error: 'Invalid permission. Must be FULL_ACCESS, VIEW_ONLY, or APPROVE_ONLY' },
        { status: 400 },
      );
    }

    if (!PIN_REGEX.test(pin)) {
      return NextResponse.json(
        { error: 'PIN must be exactly 6 digits' },
        { status: 400 },
      );
    }

    const targetUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (targetUser.orgId !== caller.orgId) {
      return NextResponse.json(
        { error: 'User does not belong to your organization' },
        { status: 403 },
      );
    }

    const activeGrantCount = await prisma.cashAccessGrant.count({
      where: { orgId: caller.orgId, isActive: true },
    });

    if (activeGrantCount >= MAX_GRANTS_PER_ORG) {
      return NextResponse.json(
        { error: `Maximum ${MAX_GRANTS_PER_ORG} active cash access grants per organization` },
        { status: 400 },
      );
    }

    const existingGrant = await prisma.cashAccessGrant.findUnique({
      where: { userId },
    });

    if (existingGrant && existingGrant.isActive) {
      return NextResponse.json(
        { error: 'User already has an active cash access grant' },
        { status: 400 },
      );
    }

    const pinHash = await bcrypt.hash(pin, 12);

    const grant = existingGrant
      ? await prisma.cashAccessGrant.update({
          where: { userId },
          data: {
            permission: permission as 'FULL_ACCESS' | 'VIEW_ONLY' | 'APPROVE_ONLY',
            pinHash,
            pinFailures: 0,
            pinLockedUntil: null,
            lastPinEntry: null,
            isActive: true,
            grantedById: caller.id,
            grantedAt: new Date(),
            revokedAt: null,
            revokedById: null,
          },
        })
      : await prisma.cashAccessGrant.create({
          data: {
            orgId: caller.orgId,
            userId,
            grantedById: caller.id,
            permission: permission as 'FULL_ACCESS' | 'VIEW_ONLY' | 'APPROVE_ONLY',
            pinHash,
          },
        });

    await logCashAction(
      caller.orgId,
      caller.id,
      'ACCESS_GRANTED',
      grant.id,
      `Granted ${permission} to user ${targetUser.name}`,
      request.headers.get('x-forwarded-for') ?? undefined,
    );

    return NextResponse.json({
      id: grant.id,
      userId: grant.userId,
      permission: grant.permission,
      grantedAt: grant.grantedAt,
    }, { status: 201 });
  } catch (error) {
    console.error('Cash access grant error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
