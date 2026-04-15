import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiServerError, apiNotFound } from '@/lib/api-error';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const component = await prisma.cAMComponent.findUnique({
      where: { id },
      include: { actuals: true },
    });
    if (!component) return apiNotFound('CAM Component');
    return apiSuccess(component);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const existing = await prisma.cAMComponent.findUnique({ where: { id } });
    if (!existing) return apiNotFound('CAM Component');

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (body.name !== undefined) updates.name = body.name;
    if (body.description !== undefined) updates.description = body.description;
    if (body.monthlyCost !== undefined) {
      updates.monthlyCost = BigInt(body.monthlyCost);
      updates.annualBudget = BigInt(body.monthlyCost) * BigInt(12);
    }
    if (body.allocationMethod !== undefined) updates.allocationMethod = body.allocationMethod;
    if (body.fixedAmount !== undefined) updates.fixedAmount = body.fixedAmount !== null ? BigInt(body.fixedAmount) : null;
    if (body.isRecoverable !== undefined) updates.isRecoverable = body.isRecoverable;
    if (body.vendorCategory !== undefined) updates.vendorCategory = body.vendorCategory;
    if (body.applicableTenantIds !== undefined) updates.applicableTenantIds = body.applicableTenantIds;
    if (body.sortOrder !== undefined) updates.sortOrder = body.sortOrder;

    const component = await prisma.cAMComponent.update({
      where: { id },
      data: updates,
      include: { actuals: true },
    });

    return apiSuccess(component);
  } catch (error) {
    return apiServerError(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const existing = await prisma.cAMComponent.findUnique({ where: { id } });
    if (!existing) return apiNotFound('CAM Component');

    const component = await prisma.cAMComponent.update({
      where: { id },
      data: { isActive: false },
    });

    return apiSuccess(component);
  } catch (error) {
    return apiServerError(error);
  }
}
