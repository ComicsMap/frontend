import { RequesterError } from '@lib/requester';
import * as API from '@services/issues/issues.api';
import * as Types from '@services/issues/issues.types';
import { queryOptions } from '@tanstack/react-query';

export const ISSUES_QUERY_KEYS = {
  list: (query: Types.ListIssuesQuery) => ['issues', 'list', query] as const,
  retrieve: (uuid: string) => ['issues', 'retrieve', uuid] as const,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as const satisfies Record<string, (...args: any[]) => readonly any[]>;

export const listIssuesOptions = (query: Types.ListIssuesQuery) =>
  queryOptions<Types.ListIssuesResponse, RequesterError>({
    queryKey: ISSUES_QUERY_KEYS.list(query),
    queryFn: () => API.listIssues(query),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });

export const retrieveIssueOptions = (uuid: string) =>
  queryOptions<Types.RetrieveIssueResponse, RequesterError>({
    queryKey: ISSUES_QUERY_KEYS.retrieve(uuid),
    queryFn: () => API.retrieveIssue(uuid),
    enabled: !!uuid,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });
