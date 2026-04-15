import { PrismaClient } from '@prisma/client';

const MODEL_CONFIG: Record<string, { field: string }> = {
  booking: { field: 'bookingNumber' },
  helpdeskTicket: { field: 'ticketNumber' },
  purchaseOrder: { field: 'poNumber' },
  maintenanceBill: { field: 'billNumber' },
  lease: { field: 'leaseNumber' },
  leaseInvoice: { field: 'invoiceNumber' },
  vendorInvoice: { field: 'invoiceNumber' },
  purchaseRequisition: { field: 'prNumber' },
  workOrder: { field: 'workOrderNumber' },
  rABill: { field: 'raBillNumber' },
  goodsReceivedNote: { field: 'grnNumber' },
  materialIssue: { field: 'issueNumber' },
};

export async function generateNumber(
  prisma: PrismaClient,
  prefix: string,
  model: string,
  field?: string
): Promise<string> {
  const year = new Date().getFullYear();
  const pattern = `${prefix}-${year}-`;
  const actualField = field || MODEL_CONFIG[model]?.field || 'id';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const delegate = (prisma as Record<string, any>)[model];
  const latest = await delegate.findFirst({
    where: { [actualField]: { startsWith: pattern } },
    orderBy: { [actualField]: 'desc' },
  });

  let seq = 1;
  if (latest) {
    const val = latest[actualField] as string;
    const parts = val.split('-');
    seq = parseInt(parts[parts.length - 1]) + 1;
  }

  return `${pattern}${String(seq).padStart(4, '0')}`;
}
