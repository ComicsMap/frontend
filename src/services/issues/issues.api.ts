import requester from '@lib/requester';
import * as Types from '@services/issues/issues.types';

const BASE_URL = '/issues';

export const listIssues = async (query: Types.ListIssuesQuery) =>
  requester().get<Types.ListIssuesResponse>(`${BASE_URL}`, {
    params: query,
  });

export const retrieveIssue = async (uuid: string) =>
  requester().get<Types.RetrieveIssueResponse>(`${BASE_URL}/${uuid}`);
