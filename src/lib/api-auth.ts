import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken, type TokenPayload } from '@/lib/auth-utils';

export type Role =
  | 'SUPER_ADMIN'
  | 'ORG_ADMIN'
  | 'PROJECT_MANAGER'
  | 'SALES_HEAD'
  | 'SALES_EXEC'
  | 'SITE_ENGINEER'
  | 'FINANCE_MANAGER'
  | 'FINANCE_EXEC'
  | 'COMMUNITY_MANAGER'
  | 'FACILITY_MANAGER'
  | 'STORE_MANAGER'
  | 'TECHNICIAN'
  | 'SECURITY_GUARD'
  | 'RESIDENT_USER';

export interface AuthContext {
  userId: string;
  orgId: string;
  role: Role;
  user: { id: string; name: string; email: string; role: Role; orgId: string; isActive: boolean };
  token: TokenPayload;
}

export type AuthHandler = (
  req: NextRequest,
  ctx: AuthContext,
  params?: Record<string, string>
) => Promise<NextResponse>;

const ADMIN_ROLES: Role[] = ['SUPER_ADMIN', 'ORG_ADMIN'];
const MANAGEMENT_ROLES: Role[] = [...ADMIN_ROLES, 'PROJECT_MANAGER'];
const FINANCE_ROLES: Role[] = [...MANAGEMENT_ROLES, 'FINANCE_MANAGER', 'FINANCE_EXEC'];
const SALES_ROLES: Role[] = [...MANAGEMENT_ROLES, 'SALES_HEAD', 'SALES_EXEC'];
const FMS_ROLES: Role[] = [...MANAGEMENT_ROLES, 'FACILITY_MANAGER', 'TECHNICIAN', 'COMMUNITY_MANAGER'];
const ALL_ROLES: Role[] = [
  'SUPER_ADMIN', 'ORG_ADMIN', 'PROJECT_MANAGER', 'SALES_HEAD', 'SALES_EXEC',
  'SITE_ENGINEER', 'FINANCE_MANAGER', 'FINANCE_EXEC', 'COMMUNITY_MANAGER',
  'FACILITY_MANAGER', 'STORE_MANAGER', 'TECHNICIAN', 'SECURITY_GUARD', 'RESIDENT_USER',
];

export const ROLE_GROUPS = {
  ADMIN: ADMIN_ROLES,
  MANAGEMENT: MANAGEMENT_ROLES,
  FINANCE: FINANCE_ROLES,
  SALES: SALES_ROLES,
  FMS: FMS_ROLES,
  ALL: ALL_ROLES,
} as const;

/**
 * Wraps an API route handler with authentication and optional role-based access control.
 *
 * Usage:
 *   export const GET = withAuth(async (req, ctx) => { ... });
 *   export const POST = withAuth(async (req, ctx) => { ... }, ['ORG_ADMIN', 'PROJECT_MANAGER']);
 *   export const DELETE = withAuth(async (req, ctx) => { ... }, ROLE_GROUPS.ADMIN);
 */
export function withAuth(handler: AuthHandler, allowedRoles?: readonly Role[]) {
  return async (req: NextRequest, routeCtx?: { params?: Promise<Record<string, string>> }) => {
    const token = req.cookies.get('neev-token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHENTICATED' },
        { status: 401 }
      );
    }

    let payload: TokenPayload;
    try {
      payload = await verifyToken(token);
    } catch {
      return NextResponse.json(
        { error: 'Invalid or expired token', code: 'TOKEN_INVALID' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true, role: true, orgId: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: 'Account disabled or not found', code: 'ACCOUNT_DISABLED' },
        { status: 401 }
      );
    }

    const role = user.role as Role;

    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions', code: 'FORBIDDEN', requiredRoles: allowedRoles },
        { status: 403 }
      );
    }

    const resolvedParams = routeCtx?.params ? await routeCtx.params : undefined;

    const ctx: AuthContext = { userId: user.id, orgId: user.orgId, role, user, token: payload };

    return handler(req, ctx, resolvedParams);
  };
}

/**
 * Ensures a projectId belongs to the authenticated user's organization.
 * Returns the validated projectId or null if invalid.
 */
export async function validateProjectAccess(projectId: string, orgId: string): Promise<boolean> {
  const project = await prisma.project.findFirst({
    where: { id: projectId, orgId, isActive: true },
    select: { id: true },
  });
  return !!project;
}
