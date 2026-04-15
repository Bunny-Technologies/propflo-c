import { NextRequest } from 'next/server';
import { apiSuccess, apiServerError } from '@/lib/api-error';

export async function GET(_request: NextRequest) {
  try {
    return apiSuccess({ data: [], message: 'Store transfers endpoint — coming soon' });
  } catch (error) { return apiServerError(error); }
}

export async function POST(_request: NextRequest) {
  try {
    return apiSuccess({ message: 'Store transfers creation — coming soon' }, 201);
  } catch (error) { return apiServerError(error); }
}
