import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

const ADMIN_ROLES = ['SUPER_ADMIN', 'ORG_ADMIN'];

export async function GET() {
  try {
    const caller = await getCurrentUser();
    if (!caller) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!ADMIN_ROLES.includes(caller.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const grants = await prisma.cashAccessGrant.findMany({
      where: { orgId: caller.orgId },
      orderBy: { grantedAt: 'desc' },
    });

    const userIds = [
      ...new Set([
        ...grants.map((g) => g.userId),
        ...grants.map((g) => g.grantedById),
        ...grants.filter((g) => g.revokedById).map((g) => g.revokedById as string),
      ]),
    ];

    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    const enriched = grants.map((g) => ({
      id: g.id,
      userId: g.userId,
      userName: userMap.get(g.userId)?.name ?? 'Unknown',
      userEmail: userMap.get(g.userId)?.email ?? '',
      permission: g.permission,
      grantedById: g.grantedById,
      grantedByName: userMap.get(g.grantedById)?.name ?? 'Unknown',
      grantedAt: g.grantedAt,
      isActive: g.isActive,
      revokedAt: g.revokedAt,
      revokedById: g.revokedById,
      revokedByName: g.revokedById ? (userMap.get(g.revokedById)?.name ?? 'Unknown') : null,
    }));

    const activeCount = grants.filter((g) => g.isActive).length;

    return NextResponse.json({ grants: enriched, activeCount, maxGrants: 3 });
  } catch (error) {
    console.error('Cash access list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
