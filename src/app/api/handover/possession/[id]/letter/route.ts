import { prisma } from '@/lib/prisma';
import { apiNotFound, apiServerError } from '@/lib/api-error';
import { renderToStream, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { NextRequest } from 'next/server';
import React from 'react';

const styles = StyleSheet.create({
  page: {
    padding: 50,
    fontSize: 11,
    fontFamily: 'Helvetica',
    lineHeight: 1.6,
  },
  header: {
    textAlign: 'center',
    marginBottom: 30,
  },
  companyName: {
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 4,
  },
  companyDetails: {
    fontSize: 9,
    color: '#555',
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    marginVertical: 15,
  },
  title: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
    marginBottom: 20,
    textDecoration: 'underline',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  label: {
    width: 160,
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
  },
  value: {
    flex: 1,
    fontSize: 10,
  },
  body: {
    marginTop: 20,
    fontSize: 10,
    textAlign: 'justify',
  },
  signature: {
    marginTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  signatureBlock: {
    width: 200,
  },
  signatureLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    marginBottom: 4,
    marginTop: 40,
  },
  signatureLabel: {
    fontSize: 9,
    color: '#555',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 50,
    right: 50,
    textAlign: 'center',
    fontSize: 8,
    color: '#999',
  },
});

function formatDateIST(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

interface LetterData {
  letterDate: Date;
  possessionDate: Date;
  customerName: string;
  customerAddress: string | null;
  unitNumber: string;
  towerName: string;
  projectName: string;
  bookingNumber: string;
  orgName: string;
  orgAddress: string | null;
  orgPhone: string | null;
  orgEmail: string | null;
}

function buildLetterDocument(data: LetterData) {
  return React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: 'A4', style: styles.page },
      React.createElement(
        View,
        { style: styles.header },
        React.createElement(Text, { style: styles.companyName }, data.orgName),
        data.orgAddress && React.createElement(Text, { style: styles.companyDetails }, data.orgAddress),
        React.createElement(
          Text,
          { style: styles.companyDetails },
          [data.orgPhone, data.orgEmail].filter(Boolean).join(' | ')
        )
      ),
      React.createElement(View, { style: styles.divider }),
      React.createElement(
        Text,
        { style: styles.title },
        'POSSESSION LETTER'
      ),
      React.createElement(
        View,
        { style: styles.row },
        React.createElement(Text, { style: styles.label }, 'Date:'),
        React.createElement(Text, { style: styles.value }, formatDateIST(data.letterDate))
      ),
      React.createElement(
        View,
        { style: styles.row },
        React.createElement(Text, { style: styles.label }, 'Booking Reference:'),
        React.createElement(Text, { style: styles.value }, data.bookingNumber)
      ),
      React.createElement(View, { style: styles.divider }),
      React.createElement(
        View,
        { style: styles.row },
        React.createElement(Text, { style: styles.label }, 'Customer Name:'),
        React.createElement(Text, { style: styles.value }, data.customerName)
      ),
      data.customerAddress &&
        React.createElement(
          View,
          { style: styles.row },
          React.createElement(Text, { style: styles.label }, 'Address:'),
          React.createElement(Text, { style: styles.value }, data.customerAddress)
        ),
      React.createElement(
        View,
        { style: styles.row },
        React.createElement(Text, { style: styles.label }, 'Project:'),
        React.createElement(Text, { style: styles.value }, data.projectName)
      ),
      React.createElement(
        View,
        { style: styles.row },
        React.createElement(Text, { style: styles.label }, 'Tower / Block:'),
        React.createElement(Text, { style: styles.value }, data.towerName)
      ),
      React.createElement(
        View,
        { style: styles.row },
        React.createElement(Text, { style: styles.label }, 'Unit Number:'),
        React.createElement(Text, { style: styles.value }, data.unitNumber)
      ),
      React.createElement(
        View,
        { style: styles.row },
        React.createElement(Text, { style: styles.label }, 'Possession Date:'),
        React.createElement(Text, { style: styles.value }, formatDateIST(data.possessionDate))
      ),
      React.createElement(
        Text,
        { style: styles.body },
        `Dear ${data.customerName},\n\nWe are pleased to inform you that the construction and finishing of your unit ${data.unitNumber} in ${data.towerName}, ${data.projectName} has been completed and is ready for possession.\n\nYou are requested to kindly visit the site office to complete the handover formalities and collect the keys at your earliest convenience on or after ${formatDateIST(data.possessionDate)}.\n\nPlease bring the original copies of your booking agreement and identity documents. Our team will walk you through the handover checklist and hand over the keys upon completion of all formalities.\n\nWe thank you for choosing ${data.orgName} and wish you a happy and comfortable stay.`
      ),
      React.createElement(
        View,
        { style: styles.signature },
        React.createElement(
          View,
          { style: styles.signatureBlock },
          React.createElement(View, { style: styles.signatureLine }),
          React.createElement(Text, { style: styles.signatureLabel }, 'Authorized Signatory'),
          React.createElement(Text, { style: styles.signatureLabel }, data.orgName)
        ),
        React.createElement(
          View,
          { style: styles.signatureBlock },
          React.createElement(View, { style: styles.signatureLine }),
          React.createElement(Text, { style: styles.signatureLabel }, 'Customer Acknowledgment'),
          React.createElement(Text, { style: styles.signatureLabel }, data.customerName)
        )
      ),
      React.createElement(
        Text,
        { style: styles.footer },
        'This is a system-generated document. For queries, contact the project office.'
      )
    )
  );
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const letter = await prisma.possessionLetter.findUnique({
      where: { id },
    });

    if (!letter) {
      return apiNotFound('Possession letter');
    }

    const booking = await prisma.booking.findUnique({
      where: { id: letter.bookingId },
      include: {
        unit: {
          include: { tower: true },
        },
        project: {
          include: { org: true },
        },
      },
    });

    if (!booking) {
      return apiNotFound('Booking');
    }

    const data: LetterData = {
      letterDate: letter.letterDate,
      possessionDate: letter.possessionDate,
      customerName: booking.customerName,
      customerAddress: booking.customerAddress,
      unitNumber: booking.unit.unitNumber,
      towerName: booking.unit.tower.name,
      projectName: booking.project.name,
      bookingNumber: booking.bookingNumber,
      orgName: booking.project.org.name,
      orgAddress: booking.project.org.address,
      orgPhone: booking.project.org.phone,
      orgEmail: booking.project.org.email,
    };

    const pdfDoc = buildLetterDocument(data);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const stream = await renderToStream(pdfDoc as unknown as React.ReactElement<any>);

    return new Response(stream as unknown as ReadableStream, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="possession-letter-${booking.bookingNumber}.pdf"`,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
