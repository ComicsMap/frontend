'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export const useQueryState = <T>(key: string, defaultValue: T) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const value = searchParams.get(key) ?? defaultValue;

  const set = useCallback(
    (newValue: Nullable<string>) => {
      const params = new URLSearchParams(searchParams.toString());
      if (newValue === null) {
        params.delete(key);
      } else {
        params.set(key, newValue);
      }
      router.push(`?${params.toString()}`, { scroll: false, shallow: true });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchParams, key],
  );

  return [value, set] as const;
};
