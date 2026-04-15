import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import type { CashPermission } from '@prisma/client';

export const APPROVAL_THRESHOLD_PAISE = 10_000_000; // ₹1,00,000

const PIN_LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const MAX_PIN_FAILURES = 5;
const CASH_SESSION_DURATION_MS = 30 * 60 * 1000; // 30 minutes

interface VerifyPinResult {
  success: boolean;
  error?: string;
  permission?: CashPermission;
  attemptsRemaining?: number;
}

export async function verifyCashPin(
  userId: string,
  pin: string,
): Promise<VerifyPinResult> {
  const grant = await prisma.cashAccessGrant.findUnique({
    where: { userId },
  });

  if (!grant || !grant.isActive) {
    return { success: false, error: 'No active cash access grant' };
  }

  if (grant.pinLockedUntil && grant.pinLockedUntil > new Date()) {
    const remaining = Math.ceil(
      (grant.pinLockedUntil.getTime() - Date.now()) / 60_000,
    );
    return {
      success: false,
      error: `PIN locked. Try again in ${remaining} minute(s)`,
      attemptsRemaining: 0,
    };
  }

  const valid = await bcrypt.compare(pin, grant.pinHash);

  if (!valid) {
    const failures = grant.pinFailures + 1;
    const lockedUntil =
      failures >= MAX_PIN_FAILURES
        ? new Date(Date.now() + PIN_LOCK_DURATION_MS)
        : null;

    await prisma.cashAccessGrant.update({
      where: { userId },
      data: {
        pinFailures: failures,
        pinLockedUntil: lockedUntil,
        lastPinEntry: new Date(),
      },
    });

    return {
      success: false,
      error: 'Incorrect PIN',
      attemptsRemaining: Math.max(0, MAX_PIN_FAILURES - failures),
    };
  }

  await prisma.cashAccessGrant.update({
    where: { userId },
    data: {
      pinFailures: 0,
      pinLockedUntil: null,
      lastPinEntry: new Date(),
    },
  });

  return { success: true, permission: grant.permission };
}

interface CashAccessResult {
  hasAccess: boolean;
  permission?: CashPermission;
}

export async function hasCashAccess(
  userId: string,
): Promise<CashAccessResult> {
  const grant = await prisma.cashAccessGrant.findUnique({
    where: { userId },
  });

  if (!grant || !grant.isActive) {
    return { hasAccess: false };
  }

  if (!grant.lastPinEntry) {
    return { hasAccess: false };
  }

  const elapsed = Date.now() - grant.lastPinEntry.getTime();
  if (elapsed > CASH_SESSION_DURATION_MS) {
    return { hasAccess: false };
  }

  return { hasAccess: true, permission: grant.permission };
}

export async function logCashAction(
  orgId: string,
  userId: string,
  action: string,
  entityId?: string,
  details?: string,
  ipAddress?: string,
): Promise<void> {
  await prisma.cashAuditLog.create({
    data: { orgId, userId, action, entityId, details, ipAddress },
  });
}

export function getCashSessionExpiry(): Date {
  return new Date(Date.now() + CASH_SESSION_DURATION_MS);
}
