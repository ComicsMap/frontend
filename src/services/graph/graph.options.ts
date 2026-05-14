import { RequesterError } from '@lib/requester';
import * as API from '@services/graph/graph.api';
import * as Types from '@services/graph/graph.types';
import { queryOptions } from '@tanstack/react-query';

export const GRAPH_QUERY_KEYS = {
  meta: () => ['graph', 'meta'] as const,
  window: (query: Types.GetWindowQuery) =>
    [
      'graph',
      'window',
      query.xMin,
      query.xMax,
      query.yMin,
      query.yMax,
    ] as const,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as const satisfies Record<string, (...args: any[]) => readonly any[]>;

export const metaOptions = () =>
  queryOptions<Types.GetMetaResponse, RequesterError>({
    queryKey: ['graph', 'meta'],
    queryFn: () => API.getMeta(),
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60 * 6, // 6 hours
    refetchOnWindowFocus: false,
  });

export const windowOptions = (query: Types.GetWindowQuery) =>
  queryOptions<Types.GetWindowResponse, RequesterError>({
    queryKey: GRAPH_QUERY_KEYS.window(query),
    queryFn: () => API.getWindow(query),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    placeholderData: (prev) => prev,
    retry: (count: number, error: RequesterError) => {
      if ([408, 429, 500, 502, 503, 504].includes(error.status) && count < 3)
        return true;
      return false;
    },
  });
