import useSWR, { type SWRConfiguration } from 'swr';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    const err = new Error('Fetch failed') as Error & { status: number };
    err.status = res.status;
    throw err;
  }
  return res.json();
};

interface UseSWRFetchOptions<T> extends SWRConfiguration<T> {
  enabled?: boolean;
}

export function useSWRFetch<T = unknown>(
  url: string | null,
  options?: UseSWRFetchOptions<T>
) {
  const { enabled = true, ...swrOptions } = options || {};
  const key = enabled && url ? url : null;

  const { data, error, isLoading, isValidating, mutate } = useSWR<T>(
    key,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 5000,
      ...swrOptions,
    }
  );

  return {
    data: data ?? null,
    error: error as (Error & { status?: number }) | undefined,
    isLoading,
    isValidating,
    mutate,
  };
}
