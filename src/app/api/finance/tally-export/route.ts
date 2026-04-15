import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type ExportType = 'maintenance-bills' | 'vendor-invoices' | 'payments';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDate(date: Date): string {
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}

function toRupees(paise: bigint | number): string {
  return (Number(paise) / 100).toFixed(2);
}

function buildMaintenanceBillsXml(
  bills: Array<{
    billNumber: string;
    totalAmount: bigint;
    gstAmount: bigint;
    subtotal: bigint;
    createdAt: Date;
    resident: { name: string } | null;
  }>
): string {
  const vouchers = bills.map((bill) => {
    const partyName = bill.resident?.name ?? 'Unknown Resident';
    const total = toRupees(bill.totalAmount);
    const gst = toRupees(bill.gstAmount);
    const base = toRupees(bill.subtotal);
    const date = formatDate(bill.createdAt);

    return `
    <VOUCHER VCHTYPE="Sales" ACTION="Create">
      <DATE>${date}</DATE>
      <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
      <VOUCHERNUMBER>${escapeXml(bill.billNumber)}</VOUCHERNUMBER>
      <PARTYLEDGERNAME>${escapeXml(partyName)}</PARTYLEDGERNAME>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${escapeXml(partyName)}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
        <AMOUNT>-${total}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>Maintenance Income</LEDGERNAME>
        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
        <AMOUNT>${base}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>GST Output</LEDGERNAME>
        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
        <AMOUNT>${gst}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
    </VOUCHER>`;
  });

  return vouchers.join('\n');
}

function buildVendorInvoicesXml(
  invoices: Array<{
    invoiceNumber: string;
    amount: bigint;
    gstAmount: bigint;
    tdsAmount: bigint;
    netPayable: bigint;
    invoiceDate: Date;
    vendor: { name: string; gstin: string | null };
  }>
): string {
  const vouchers = invoices.map((inv) => {
    const vendorName = inv.vendor.name;
    const net = toRupees(inv.netPayable);
    const base = toRupees(inv.amount);
    const gst = toRupees(inv.gstAmount);
    const tds = toRupees(inv.tdsAmount);
    const date = formatDate(inv.invoiceDate);

    let entries = `
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>Purchase Account</LEDGERNAME>
        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
        <AMOUNT>${base}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>GST Input</LEDGERNAME>
        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
        <AMOUNT>${gst}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${escapeXml(vendorName)}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
        <AMOUNT>-${net}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>`;

    if (Number(inv.tdsAmount) > 0) {
      entries += `
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>TDS Payable</LEDGERNAME>
        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
        <AMOUNT>-${tds}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>`;
    }

    return `
    <VOUCHER VCHTYPE="Purchase" ACTION="Create">
      <DATE>${date}</DATE>
      <VOUCHERTYPENAME>Purchase</VOUCHERTYPENAME>
      <VOUCHERNUMBER>${escapeXml(inv.invoiceNumber)}</VOUCHERNUMBER>
      <PARTYLEDGERNAME>${escapeXml(vendorName)}</PARTYLEDGERNAME>
      ${inv.vendor.gstin ? `<PARTYGSTIN>${escapeXml(inv.vendor.gstin)}</PARTYGSTIN>` : ''}
      ${entries}
    </VOUCHER>`;
  });

  return vouchers.join('\n');
}

function buildPaymentsXml(
  payments: Array<{
    receiptNumber: string | null;
    amount: bigint;
    method: string;
    paymentDate: Date | null;
    createdAt: Date;
    booking: { customerName: string; bookingNumber: string };
  }>
): string {
  const vouchers = payments.map((pmt) => {
    const partyName = pmt.booking.customerName;
    const total = toRupees(pmt.amount);
    const date = formatDate(pmt.paymentDate ?? pmt.createdAt);
    const voucherNum = pmt.receiptNumber ?? pmt.booking.bookingNumber;

    return `
    <VOUCHER VCHTYPE="Receipt" ACTION="Create">
      <DATE>${date}</DATE>
      <VOUCHERTYPENAME>Receipt</VOUCHERTYPENAME>
      <VOUCHERNUMBER>${escapeXml(voucherNum)}</VOUCHERNUMBER>
      <PARTYLEDGERNAME>${escapeXml(partyName)}</PARTYLEDGERNAME>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${escapeXml(pmt.method)} Account</LEDGERNAME>
        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
        <AMOUNT>-${total}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
      <ALLLEDGERENTRIES.LIST>
        <LEDGERNAME>${escapeXml(partyName)}</LEDGERNAME>
        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
        <AMOUNT>${total}</AMOUNT>
      </ALLLEDGERENTRIES.LIST>
    </VOUCHER>`;
  });

  return vouchers.join('\n');
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as ExportType | null;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const projectId = searchParams.get('projectId');

    if (!type || !['maintenance-bills', 'vendor-invoices', 'payments'].includes(type)) {
      return NextResponse.json(
        { error: 'type must be one of: maintenance-bills, vendor-invoices, payments' },
        { status: 400 }
      );
    }

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate + 'T23:59:59.999Z');

    let voucherXml = '';

    if (type === 'maintenance-bills') {
      const where: Record<string, unknown> = {};
      if (projectId) where.projectId = projectId;
      if (Object.keys(dateFilter).length) where.createdAt = dateFilter;

      const bills = await prisma.maintenanceBill.findMany({
        where,
        include: { resident: { select: { name: true } } },
        orderBy: { createdAt: 'asc' },
      });

      const billsWithGst = bills.map((b) => ({
        ...b,
        gstAmount: BigInt(0),
      }));

      voucherXml = buildMaintenanceBillsXml(billsWithGst);
    } else if (type === 'vendor-invoices') {
      const where: Record<string, unknown> = {};
      if (projectId) where.projectId = projectId;
      if (Object.keys(dateFilter).length) where.invoiceDate = dateFilter;

      const invoices = await prisma.vendorInvoice.findMany({
        where,
        include: { vendor: { select: { name: true, gstin: true } } },
        orderBy: { invoiceDate: 'asc' },
      });

      voucherXml = buildVendorInvoicesXml(invoices);
    } else {
      const where: Record<string, unknown> = { status: 'SUCCESS' };
      if (Object.keys(dateFilter).length) where.createdAt = dateFilter;

      const payments = await prisma.payment.findMany({
        where,
        include: {
          booking: { select: { customerName: true, bookingNumber: true } },
        },
        orderBy: { createdAt: 'asc' },
      });

      voucherXml = buildPaymentsXml(payments);
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
      </REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          ${voucherXml}
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;

    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml',
        'Content-Disposition': `attachment; filename="tally-export-${type}-${new Date().toISOString().slice(0, 10)}.xml"`,
      },
    });
  } catch (error) {
    console.error('Tally export error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
