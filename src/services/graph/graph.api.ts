import requester from '@lib/requester';
import * as Types from '@services/graph/graph.types';

const BASE_URL = '/graph';

export const getWindow = async (query: Types.GetWindowQuery) =>
  requester().get<Types.GetWindowResponse>(`${BASE_URL}/window`, {
    params: query,
  });

export const getMeta = async () =>
  requester().get<Types.GetMetaResponse>(`${BASE_URL}/meta`);
