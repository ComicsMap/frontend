import requester from '@lib/requester';
import * as Types from '@services/graph/graph.types';

const BASE_URL = '/graph';

export const getSubgraph = async (query: Types.GetSubgraphQuery) =>
  requester().get<Types.GetSubgraphResponse>(`${BASE_URL}/subgraph`, {
    params: query,
  });
