import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const { month, year, projectId } = await request.json();
    if (!month || !year || !projectId) {
      return apiError('month, year, and projectId are required');
    }

    const leases = await prisma.lease.findMany({
      where: { projectId, status: 'ACTIVE' },
      include: { tenant: true, unit: true },
    });

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return apiError('Project not found');

    const camComponents = await prisma.cAMComponent.findMany({
      where: { projectId, isActive: true, isRecoverable: true },
    });

    const occupiedUnitCount = leases.length;
    const totalLeasableArea = project.totalLeasableArea || 0;

    const created = [];

    for (const lease of leases) {
      const existing = await prisma.leaseInvoice.findUnique({
        where: { leaseId_month_year: { leaseId: lease.id, month, year } },
      });
      if (existing) continue;

      const count = await prisma.leaseInvoice.count({
        where: { invoiceNumber: { startsWith: `LI-${year}-` } },
      });
      const invoiceNumber = `LI-${year}-${String(month).padStart(2, '0')}-${String(count + 1).padStart(3, '0')}`;

      const lineItems: Array<{
        category: string;
        description: string;
        amount: bigint;
        gstRate: number;
        gstAmount: bigint;
      }> = [];

      const rentGstRate = 18;
      const rentGstAmount = BigInt(Math.round(Number(lease.monthlyRent) * rentGstRate / 100));
      lineItems.push({
        category: 'RENT',
        description: 'Monthly Rent',
        amount: lease.monthlyRent,
        gstRate: rentGstRate,
        gstAmount: rentGstAmount,
      });

      let totalCamAmount = BigInt(0);
      const unitArea = lease.unit.superArea || lease.unit.carpetArea || 0;

      for (const cam of camComponents) {
        let tenantShare = BigInt(0);

        switch (cam.allocationMethod) {
          case 'BY_SQFT':
            if (totalLeasableArea > 0) {
              tenantShare = BigInt(Math.round(Number(cam.monthlyCost) * unitArea / totalLeasableArea));
            }
            break;
          case 'BY_UNIT':
            if (occupiedUnitCount > 0) {
              tenantShare = BigInt(Math.round(Number(cam.monthlyCost) / occupiedUnitCount));
            }
            break;
          case 'FIXED':
            tenantShare = cam.fixedAmount ?? BigInt(0);
            break;
          case 'BY_FLOOR':
            if (totalLeasableArea > 0) {
              tenantShare = BigInt(Math.round(Number(cam.monthlyCost) * unitArea / totalLeasableArea));
            }
            break;
          case 'CUSTOM_PERCENT':
            if (cam.applicableTenantIds.includes(lease.tenantId)) {
              const tenantCount = cam.applicableTenantIds.length || 1;
              tenantShare = BigInt(Math.round(Number(cam.monthlyCost) / tenantCount));
            }
            break;
        }

        if (tenantShare > BigInt(0)) {
          const camGstRate = 18;
          const camGstAmount = BigInt(Math.round(Number(tenantShare) * camGstRate / 100));
          totalCamAmount += tenantShare;

          lineItems.push({
            category: 'CAM',
            description: cam.name,
            amount: tenantShare,
            gstRate: camGstRate,
            gstAmount: camGstAmount,
          });
        }
      }

      const subtotal = lease.monthlyRent + totalCamAmount;
      const gstOnRent = rentGstAmount;
      const gstOnCam = lineItems
        .filter((li) => li.category === 'CAM')
        .reduce((sum, li) => sum + li.gstAmount, BigInt(0));
      const totalGst = gstOnRent + gstOnCam;
      const tds = BigInt(Math.round(Number(lease.monthlyRent) * 10 / 100));
      const netPayable = subtotal + totalGst - tds;
      const dueDate = new Date(year, month - 1, 10);

      const invoice = await prisma.$transaction(async (tx) => {
        const inv = await tx.leaseInvoice.create({
          data: {
            invoiceNumber,
            leaseId: lease.id,
            tenantId: lease.tenantId,
            month,
            year,
            rentAmount: lease.monthlyRent,
            camAmount: totalCamAmount,
            subtotal,
            gstOnRent,
            gstOnCam,
            totalGst,
            tdsDeducted: tds,
            netPayable,
            dueDate,
          },
        });

        for (const li of lineItems) {
          await tx.leaseInvoiceLineItem.create({
            data: {
              invoiceId: inv.id,
              category: li.category,
              description: li.description,
              amount: li.amount,
              gstRate: li.gstRate,
              gstAmount: li.gstAmount,
            },
          });
        }

        return tx.leaseInvoice.findUnique({
          where: { id: inv.id },
          include: { lineItems: true },
        });
      });

      created.push(invoice);
    }

    return apiSuccess({ generated: created.length, invoices: created }, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
