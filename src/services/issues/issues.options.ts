import { RequesterError } from '@lib/requester';
import * as API from '@services/issues/issues.api';
import * as Types from '@services/issues/issues.types';
import { queryOptions } from '@tanstack/react-query';

export const listIssuesOptions = (query: Types.ListIssuesQuery) =>
  queryOptions<Types.ListIssuesResponse, RequesterError>({
    queryKey: ['issues', 'list', query],
    queryFn: () => API.listIssues(query),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
    refetchOnWindowFocus: false,
  });

export const retrieveIssueOptions = (uuid: string) =>
  queryOptions<Types.RetrieveIssueResponse, RequesterError>({
    queryKey: ['issues', 'retrieve', uuid],
    queryFn: () => API.retrieveIssue(uuid),
    enabled: !!uuid,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
    refetchOnWindowFocus: false,
  });
