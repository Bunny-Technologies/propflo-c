import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { toDataURL } from 'qrcode';
import type { VisitorPurpose, VisitorStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;
    if (search) where.OR = [
      { visitorName: { contains: search, mode: 'insensitive' } },
      { visitorPhone: { contains: search } },
    ];

    const [data, total] = await prisma.$transaction([
      prisma.visitorEntry.findMany({
        where,
        include: { resident: { select: { name: true, unit: { select: { unitNumber: true } } } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.visitorEntry.count({ where }),
    ]);

    return apiSuccess({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { return apiServerError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.visitorName || !body.purpose || !body.projectId) {
      return apiError('visitorName, purpose and projectId are required');
    }

    const isCab = body.purpose === 'CAB';
    const isDelivery = body.purpose === 'DELIVERY';

    const visitor = await prisma.visitorEntry.create({
      data: {
        projectId: body.projectId as string,
        visitorName: body.visitorName as string,
        visitorPhone: (body.visitorPhone as string) || null,
        visitorCompany: (body.visitorCompany as string) || null,
        purpose: body.purpose as VisitorPurpose,
        vehicleNumber: (body.vehicleNumber as string) || null,
        deliveryProvider: isDelivery ? ((body.deliveryProvider as string) || null) : null,
        cabProvider: isCab ? ((body.cabProvider as string) || null) : null,
        preApproved: (body.preApproved as boolean) ?? false,
        expectedAt: body.expectedAt ? new Date(body.expectedAt as string) : null,
        residentId: (body.residentId as string) || null,
        status: (isCab ? 'APPROVED' : ((body.status as string) || 'EXPECTED')) as VisitorStatus,
        remarks: isCab
          ? ((body.remarks as string) || 'CAB - Auto-approved. 30-minute entry window.')
          : ((body.remarks as string) || null),
        guardId: (body.guardId as string) || null,
        gateNumber: (body.gateNumber as string) || null,
      },
    });

    const qrDataUrl = await toDataURL(visitor.id);
    const updated = await prisma.visitorEntry.update({
      where: { id: visitor.id },
      data: { qrCode: qrDataUrl },
    });

    return apiSuccess(updated, 201);
  } catch (error) { return apiServerError(error); }
}
