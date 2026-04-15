import { NextRequest } from 'next/server';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest) {
  try {
    return apiSuccess({ data: [], message: 'Tax management endpoint — coming soon' });
  } catch (error) { return apiServerError(error); }
}
