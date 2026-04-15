import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ hasAccess: false });
    }

    const grant = await prisma.cashAccessGrant.findUnique({
      where: { userId: user.id },
    });

    if (!grant || !grant.isActive) {
      return NextResponse.json({ hasAccess: false });
    }

    return NextResponse.json({
      hasAccess: true,
      permission: grant.permission,
    });
  } catch {
    return NextResponse.json({ hasAccess: false });
  }
}
