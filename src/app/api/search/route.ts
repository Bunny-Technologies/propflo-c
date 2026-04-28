import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth, type AuthContext } from '@/lib/api-auth';
import { apiSuccess, apiError } from '@/lib/api-error';

interface SearchResult {
  type: string;
  id: string;
  title: string;
  subtitle: string;
  url: string;
  icon: string;
}

async function handler(req: NextRequest, ctx: AuthContext) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim();
  if (!q || q.length < 2) return apiError('Query must be at least 2 characters');

  const orgId = ctx.orgId;
  const pattern = `%${q}%`;
  const results: SearchResult[] = [];
  const limit = 5;

  const [units, leads, tenants, tickets, vendors, employees, assets] = await prisma.$transaction([
    prisma.unit.findMany({
      where: { tower: { project: { orgId } }, unitNumber: { contains: q, mode: 'insensitive' } },
      select: { id: true, unitNumber: true, unitType: true, status: true, floor: true },
      take: limit,
    }),
    prisma.lead.findMany({
      where: { project: { orgId }, OR: [{ name: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }, { email: { contains: q, mode: 'insensitive' } }] },
      select: { id: true, name: true, phone: true, status: true, source: true },
      take: limit,
    }),
    prisma.tenant.findMany({
      where: { project: { orgId }, OR: [{ companyName: { contains: q, mode: 'insensitive' } }, { contactPerson: { contains: q, mode: 'insensitive' } }, { gstin: { contains: q, mode: 'insensitive' } }] },
      select: { id: true, companyName: true, contactPerson: true, gstin: true },
      take: limit,
    }),
    prisma.helpdeskTicket.findMany({
      where: { project: { orgId }, OR: [{ ticketNumber: { contains: q, mode: 'insensitive' } }, { subject: { contains: q, mode: 'insensitive' } }] },
      select: { id: true, ticketNumber: true, subject: true, status: true, priority: true },
      take: limit,
    }),
    prisma.vendor.findMany({
      where: { orgId, OR: [{ name: { contains: q, mode: 'insensitive' } }, { companyName: { contains: q, mode: 'insensitive' } }, { gstin: { contains: q, mode: 'insensitive' } }] },
      select: { id: true, name: true, companyName: true, category: true },
      take: limit,
    }),
    prisma.employee.findMany({
      where: { OR: [{ name: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }] },
      select: { id: true, name: true, designation: true, department: true },
      take: limit,
    }),
    prisma.asset.findMany({
      where: { project: { orgId }, OR: [{ name: { contains: q, mode: 'insensitive' } }, { assetCode: { contains: q, mode: 'insensitive' } }, { serialNumber: { contains: q, mode: 'insensitive' } }] },
      select: { id: true, name: true, assetCode: true, location: true, status: true },
      take: limit,
    }),
  ]);

  for (const u of units) results.push({ type: 'Unit', id: u.id, title: u.unitNumber, subtitle: `${u.unitType || ''} · Floor ${u.floor ?? '-'} · ${u.status}`, url: `/sales/units`, icon: 'building' });
  for (const l of leads) results.push({ type: 'Lead', id: l.id, title: l.name, subtitle: `${l.phone} · ${l.status}`, url: `/sales/leads/${l.id}`, icon: 'user' });
  for (const t of tenants) results.push({ type: 'Tenant', id: t.id, title: t.companyName, subtitle: `${t.contactPerson} · ${t.gstin || ''}`, url: `/leasing/tenants/${t.id}`, icon: 'store' });
  for (const tk of tickets) results.push({ type: 'Ticket', id: tk.id, title: tk.ticketNumber, subtitle: `${tk.subject} · ${tk.status}`, url: `/facilities/helpdesk/${tk.id}`, icon: 'ticket' });
  for (const v of vendors) results.push({ type: 'Vendor', id: v.id, title: v.name || v.companyName || '', subtitle: `${v.category}`, url: `/procurement/vendors/${v.id}`, icon: 'truck' });
  for (const e of employees) results.push({ type: 'Employee', id: e.id, title: e.name, subtitle: `${e.designation || ''}`, url: `/hr/employees`, icon: 'users' });
  for (const a of assets) results.push({ type: 'Asset', id: a.id, title: a.name, subtitle: `${a.assetCode || ''} · ${a.location || ''} · ${a.status}`, url: `/facilities/assets/${a.id}`, icon: 'wrench' });

  return apiSuccess({ results, query: q, total: results.length });
}

export const GET = withAuth(handler);
