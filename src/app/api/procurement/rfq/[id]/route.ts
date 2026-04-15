import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiNotFound, apiServerError } from '@/lib/api-error';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rfq = await prisma.requestForQuote.findUnique({
      where: { id },
      include: {
        responses: {
          include: { vendor: { select: { id: true, name: true, companyName: true, phone: true } } },
          orderBy: { quotedRate: 'asc' },
        },
      },
    });

    if (!rfq) return apiNotFound('RFQ');
    return apiSuccess(rfq);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!body.vendorId || body.quotedRate === undefined) {
      return apiError('vendorId and quotedRate are required');
    }

    const rfq = await prisma.requestForQuote.findUnique({ where: { id } });
    if (!rfq) return apiNotFound('RFQ');

    const response = await prisma.rFQResponse.create({
      data: {
        rfqId: id,
        vendorId: body.vendorId,
        quotedRate: BigInt(body.quotedRate),
        deliveryDays: body.deliveryDays ?? 0,
        remarks: body.remarks ?? null,
      },
      include: { vendor: { select: { id: true, name: true, companyName: true } } },
    });

    await prisma.requestForQuote.update({
      where: { id },
      data: { status: 'RESPONSES_RECEIVED' },
    });

    return apiSuccess(response, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
