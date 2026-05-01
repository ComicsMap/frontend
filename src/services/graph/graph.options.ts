import { RequesterError } from '@lib/requester';
import * as API from '@services/graph/graph.api';
import * as Types from '@services/graph/graph.types';
import { queryOptions } from '@tanstack/react-query';

export const DEFAULT_SUBGRAPH_DEPTH = 10;

export const subgraphOptions = ({
  issueUuid,
  depth = DEFAULT_SUBGRAPH_DEPTH,
}: Omit<Types.GetSubgraphQuery, 'depth'> & {
  depth?: number;
}) =>
  queryOptions<Types.GetSubgraphResponse, RequesterError>({
    queryKey: ['graph', 'subgraph', issueUuid, depth],
    queryFn: () => API.getSubgraph({ issueUuid, depth }),
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    placeholderData: (prev) => prev,
  });
