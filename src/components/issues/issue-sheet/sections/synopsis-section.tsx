import { Card, CardProps } from '@components/ui/card';
import { Skeleton } from '@components/ui/skeleton';
import { cn } from '@lib/utils';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { useQuery } from '@tanstack/react-query';

interface SynopsisSectionProps extends CardProps {
  issueUuid: string;
}

export const SynopsisSection: React.FC<SynopsisSectionProps> = ({
  className,
  issueUuid,
  ...props
}) => {
  const { data, isPending } = useQuery(retrieveIssueOptions(issueUuid));

  if (!isPending && !data?.synopsis) return null;

  return (
    <Card
      className={cn('shadow-comic-md border-2 px-4 py-2 text-sm', className)}
      {...props}
    >
      {!isPending ? (
        <p>{data?.synopsis}</p>
      ) : (
        <Skeleton className="h-20 w-full" />
      )}
    </Card>
  );
};
