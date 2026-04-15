import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiError } from '@/lib/api-error';

type ExpiryStatus = 'EXPIRED' | 'CRITICAL' | 'WARNING' | 'OK';

interface ExpiryItem {
  name: string;
  category: string;
  expiryDate: string;
  status: ExpiryStatus;
  daysRemaining: number;
  entityLink: string;
}

function getExpiryStatus(expiryDate: Date): { status: ExpiryStatus; daysRemaining: number } {
  const now = new Date();
  const diff = expiryDate.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (daysRemaining < 0) return { status: 'EXPIRED', daysRemaining };
  if (daysRemaining <= 30) return { status: 'CRITICAL', daysRemaining };
  if (daysRemaining <= 90) return { status: 'WARNING', daysRemaining };
  return { status: 'OK', daysRemaining };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const orgId = searchParams.get('orgId');

    if (!orgId) return apiError('orgId is required');

    const projectWhere = projectId
      ? { id: projectId, orgId }
      : { orgId };

    const items: ExpiryItem[] = [];

    const [projects, assets, approvals] = await Promise.all([
      prisma.project.findMany({
        where: { ...projectWhere, reraValidTill: { not: null } },
        select: { id: true, name: true, reraNumber: true, reraValidTill: true },
      }),

      prisma.asset.findMany({
        where: {
          project: projectWhere,
          OR: [
            { warrantyExpiry: { not: null } },
            { amcEndDate: { not: null } },
          ],
        },
        select: {
          id: true,
          name: true,
          assetCode: true,
          warrantyExpiry: true,
          amcEndDate: true,
          amcVendor: true,
          project: { select: { name: true } },
        },
      }),

      prisma.approvalApplication.findMany({
        where: {
          project: projectWhere,
          expiryDate: { not: null },
        },
        select: {
          id: true,
          authority: true,
          applicationType: true,
          applicationNumber: true,
          expiryDate: true,
          project: { select: { name: true } },
        },
      }),
    ]);

    for (const project of projects) {
      if (project.reraValidTill) {
        const { status, daysRemaining } = getExpiryStatus(project.reraValidTill);
        items.push({
          name: `RERA Registration – ${project.name} (${project.reraNumber ?? 'N/A'})`,
          category: 'RERA Registration',
          expiryDate: project.reraValidTill.toISOString(),
          status,
          daysRemaining,
          entityLink: `/settings/organization`,
        });
      }
    }

    for (const asset of assets) {
      if (asset.warrantyExpiry) {
        const { status, daysRemaining } = getExpiryStatus(asset.warrantyExpiry);
        items.push({
          name: `Warranty – ${asset.name} (${asset.assetCode ?? asset.id.slice(0, 8)})`,
          category: 'Equipment Warranty',
          expiryDate: asset.warrantyExpiry.toISOString(),
          status,
          daysRemaining,
          entityLink: `/facility/assets`,
        });
      }
      if (asset.amcEndDate) {
        const { status, daysRemaining } = getExpiryStatus(asset.amcEndDate);
        items.push({
          name: `AMC – ${asset.name}${asset.amcVendor ? ` (${asset.amcVendor})` : ''}`,
          category: 'AMC Contracts',
          expiryDate: asset.amcEndDate.toISOString(),
          status,
          daysRemaining,
          entityLink: `/facility/assets`,
        });
      }
    }

    for (const app of approvals) {
      if (app.expiryDate) {
        const { status, daysRemaining } = getExpiryStatus(app.expiryDate);
        const categoryMap: Record<string, string> = {
          'FIRE_NOC': 'Fire NOC',
          'LIFT_INSPECTION': 'Lift Inspection',
          'ENVIRONMENTAL': 'Environmental Clearance',
          'BUILDING_PERMIT': 'Building Permit',
        };
        const cat = categoryMap[app.applicationType] ?? app.applicationType;
        items.push({
          name: `${cat} – ${app.project.name} (${app.applicationNumber ?? app.authority})`,
          category: cat,
          expiryDate: app.expiryDate.toISOString(),
          status,
          daysRemaining,
          entityLink: `/settings/organization`,
        });
      }
    }

    items.sort((a, b) => a.daysRemaining - b.daysRemaining);

    const summary = {
      expired: items.filter((i) => i.status === 'EXPIRED').length,
      critical: items.filter((i) => i.status === 'CRITICAL').length,
      warning: items.filter((i) => i.status === 'WARNING').length,
      ok: items.filter((i) => i.status === 'OK').length,
      total: items.length,
    };

    return apiSuccess({ items, summary });
  } catch (error) {
    return apiServerError(error);
  }
}
