import { useIssueSheetCtx } from '@components/issues/issue-sheet';
import { Card } from '@components/ui/card';
import { Skeleton } from '@components/ui/skeleton';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { useQuery } from '@tanstack/react-query';

export const SynopsisSection: React.FC = () => {
  const { issueUuid } = useIssueSheetCtx();
  const { data, isPending } = useQuery(retrieveIssueOptions(issueUuid));

  if (!isPending && !data?.synopsis) return null;

  return (
    <Card className="shadow-comic-md border-2 px-4 py-2 text-sm">
      {!isPending ? (
        <p>{data?.synopsis}</p>
      ) : (
        <Skeleton className="h-20 w-full" />
      )}
    </Card>
  );
};
