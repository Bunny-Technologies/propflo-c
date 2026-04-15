import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, apiServerError } from '@/lib/api-error';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return apiError('Email is required');
    }

    const tenant = await prisma.tenant.findFirst({
      where: { email, isActive: true },
    });

    if (!tenant) {
      return apiError('Invalid credentials', 401);
    }

    return apiSuccess({
      tenant: {
        id: tenant.id,
        companyName: tenant.companyName,
        contactPerson: tenant.contactPerson,
        email: tenant.email,
        phone: tenant.phone,
        gstin: tenant.gstin,
        pan: tenant.pan,
        address: tenant.address,
        projectId: tenant.projectId,
      },
    });
  } catch (error) {
    return apiServerError(error);
  }
}
