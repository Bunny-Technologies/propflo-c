import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const vendorId = searchParams.get('vendorId');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (vendorId) where.vendorId = vendorId;

    const contracts = await prisma.rateContract.findMany({
      where,
      include: {
        vendor: { select: { id: true, name: true, companyName: true } },
      },
      orderBy: { validTo: 'asc' },
    });

    return apiSuccess(contracts);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.vendorId || !body.materialName || body.agreedRate === undefined || !body.validFrom || !body.validTo) {
      return apiError('vendorId, materialName, agreedRate, validFrom, and validTo are required');
    }

    const contract = await prisma.rateContract.create({
      data: {
        vendorId: body.vendorId,
        materialName: body.materialName,
        agreedRate: BigInt(body.agreedRate),
        validFrom: new Date(body.validFrom),
        validTo: new Date(body.validTo),
        terms: body.terms ?? null,
        status: body.status ?? 'ACTIVE',
      },
      include: {
        vendor: { select: { id: true, name: true, companyName: true } },
      },
    });

    return apiSuccess(contract, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
