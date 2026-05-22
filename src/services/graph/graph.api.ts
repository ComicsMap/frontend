import {
  GetMetaResponse,
  GetWindowQuery,
  GetWindowResponse,
} from '@comics-map/shared/types';
import requester from '@lib/requester';

const BASE_URL = '/graph';

export const getWindow = async (query: GetWindowQuery) =>
  requester().get<GetWindowResponse>(`${BASE_URL}/window`, {
    params: query,
  });

export const getMeta = async () =>
  requester().get<GetMetaResponse>(`${BASE_URL}/meta`);
