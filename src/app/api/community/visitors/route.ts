import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';
import { toDataURL } from 'qrcode';
import type { VisitorPurpose, VisitorStatus } from '@prisma/client';

const createVisitorSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  visitorName: z.string().min(1, 'Visitor name is required'),
  purpose: z.enum(['GUEST', 'DELIVERY', 'SERVICE', 'CAB', 'FOOD_DELIVERY', 'COURIER', 'AGENT', 'OTHER']),
  visitorPhone: z.string().optional().nullable(),
  visitorCompany: z.string().optional().nullable(),
  vehicleNumber: z.string().optional().nullable(),
  deliveryProvider: z.string().optional().nullable(),
  cabProvider: z.string().optional().nullable(),
  preApproved: z.boolean().optional(),
  expectedAt: z.string().optional().nullable(),
  residentId: z.string().optional().nullable(),
  status: z.enum(['EXPECTED', 'APPROVED', 'CHECKED_IN', 'CHECKED_OUT', 'REJECTED', 'EXPIRED']).optional(),
  remarks: z.string().optional().nullable(),
  guardId: z.string().optional().nullable(),
  gateNumber: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const purpose = searchParams.get('purpose');
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;
    if (purpose) where.purpose = purpose;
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
    const parsed = createVisitorSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.flatten().fieldErrors);
    }
    const data = parsed.data;

    const isCab = data.purpose === 'CAB';
    const isDelivery = data.purpose === 'DELIVERY';

    const visitor = await prisma.visitorEntry.create({
      data: {
        projectId: data.projectId,
        visitorName: data.visitorName,
        visitorPhone: data.visitorPhone || null,
        visitorCompany: data.visitorCompany || null,
        purpose: data.purpose as VisitorPurpose,
        vehicleNumber: data.vehicleNumber || null,
        deliveryProvider: isDelivery ? (data.deliveryProvider || null) : null,
        cabProvider: isCab ? (data.cabProvider || null) : null,
        preApproved: data.preApproved ?? false,
        expectedAt: data.expectedAt ? new Date(data.expectedAt) : null,
        residentId: data.residentId || null,
        status: (isCab ? 'APPROVED' : (data.status || 'EXPECTED')) as VisitorStatus,
        remarks: isCab
          ? (data.remarks || 'CAB - Auto-approved. 30-minute entry window.')
          : (data.remarks || null),
        guardId: data.guardId || null,
        gateNumber: data.gateNumber || null,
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
