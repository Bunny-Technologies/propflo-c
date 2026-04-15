import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError, apiNotFound } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = body.email?.trim()?.toLowerCase();
    if (!email) return apiError('Email is required');

    const partner = await prisma.channelPartner.findFirst({
      where: { email: { equals: email, mode: 'insensitive' }, isActive: true },
    });

    if (!partner) return apiNotFound('Channel partner');

    return apiSuccess({
      id: partner.id,
      name: partner.name,
      companyName: partner.companyName,
      email: partner.email,
      phone: partner.phone,
      commissionPercent: partner.commissionPercent,
      orgId: partner.orgId,
    });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const partnerId = searchParams.get('partnerId');
    if (!partnerId) return apiError('partnerId is required');

    const partner = await prisma.channelPartner.findUnique({
      where: { id: partnerId },
    });
    if (!partner || !partner.isActive) return apiNotFound('Channel partner');

    const leads = await prisma.lead.findMany({
      where: { channelPartnerId: partnerId },
      select: {
        id: true,
        name: true,
        phone: true,
        status: true,
        createdAt: true,
        project: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const bookings = await prisma.booking.findMany({
      where: { lead: { channelPartnerId: partnerId } },
      select: {
        id: true,
        bookingNumber: true,
        customerName: true,
        totalValue: true,
        status: true,
        createdAt: true,
        project: { select: { name: true } },
        unit: { select: { unitNumber: true, tower: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalLeads = leads.length;
    const convertedLeads = leads.filter((l) => l.status === 'CONVERTED').length;
    const totalBookingValue = bookings.reduce((s, b) => s + Number(b.totalValue), 0);
    const commissionEarned = Math.round(totalBookingValue * (partner.commissionPercent / 100));

    // Available units across org projects
    const availableUnits = await prisma.unit.findMany({
      where: {
        tower: { project: { orgId: partner.orgId, isActive: true } },
        status: 'AVAILABLE',
      },
      select: {
        id: true,
        unitNumber: true,
        floor: true,
        bhk: true,
        superArea: true,
        currentPrice: true,
        status: true,
        tower: {
          select: {
            name: true,
            project: { select: { id: true, name: true } },
          },
        },
      },
      take: 100,
    });

    return apiSuccess({
      partner: {
        id: partner.id,
        name: partner.name,
        companyName: partner.companyName,
        commissionPercent: partner.commissionPercent,
      },
      stats: {
        totalLeads,
        convertedLeads,
        conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
        totalBookingValue,
        commissionEarned,
        activeBookings: bookings.filter(
          (b) => !['CANCELLED', 'REFUND_INITIATED', 'REFUND_COMPLETED'].includes(b.status),
        ).length,
      },
      leads,
      bookings,
      availableUnits,
    });
  } catch (error) {
    return apiServerError(error);
  }
}
