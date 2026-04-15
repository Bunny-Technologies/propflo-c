import { NextRequest } from 'next/server';
import { apiSuccess, apiServerError } from '@/lib/api-error';

interface PowerRates {
  gridRate: number;
  dgRate: number;
  waterRate: number;
  commonAllocation: string;
}

const DEFAULT_RATES: PowerRates = {
  gridRate: 900,
  dgRate: 2200,
  waterRate: 5000,
  commonAllocation: 'BY_SQFT',
};

let storedRates: PowerRates = { ...DEFAULT_RATES };

export async function GET() {
  try {
    return apiSuccess({ rates: storedRates });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.gridRate !== undefined) storedRates.gridRate = body.gridRate;
    if (body.dgRate !== undefined) storedRates.dgRate = body.dgRate;
    if (body.waterRate !== undefined) storedRates.waterRate = body.waterRate;
    if (body.commonAllocation !== undefined) storedRates.commonAllocation = body.commonAllocation;

    return apiSuccess({ rates: storedRates });
  } catch (error) {
    return apiServerError(error);
  }
}
