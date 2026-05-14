import { useIssueSheetCtx } from '@components/issues/issue-sheet';
import { Card } from '@components/ui/card';
import { Skeleton } from '@components/ui/skeleton';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import {
  ContributorRole,
  IssueContributor,
} from '@services/issues/issues.types';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Fragment, useMemo } from 'react';

interface CreditsRowProps {
  label: string;
  pluralLabel?: string;
  contributors: IssueContributor[];
}

export const CreditsRow: React.FC<CreditsRowProps> = ({
  label,
  pluralLabel,
  contributors,
}) => {
  return (
    <>
      <p className="font-heading">
        {contributors.length > 1 && !!pluralLabel ? pluralLabel : label}
      </p>
      <p className="text-muted-foreground">
        {contributors.map((writer, index) => (
          <Fragment key={writer.person.uuid}>
            <Link
              target="_blank"
              href={`/library?author=${writer.person.uuid}`}
            >
              {writer.person.displayName}
            </Link>
            {index < contributors.length - 1 && ', '}
          </Fragment>
        ))}
      </p>
    </>
  );
};

export const CreditsSection: React.FC = () => {
  const { issueUuid } = useIssueSheetCtx();
  const { data, isPending } = useQuery(retrieveIssueOptions(issueUuid));

  const writers = useMemo(() => {
    if (!data) return [];
    return data.contributors.filter(
      (contributor) => contributor.role === ContributorRole.Writer,
    );
  }, [data]);

  const artists = useMemo(() => {
    if (!data) return [];
    return data.contributors.filter(
      (contributor) => contributor.role === ContributorRole.Artist,
    );
  }, [data]);

  if (!isPending && !writers.length && !artists.length) return null;

  return (
    <Card className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 px-4 py-2 text-sm border-2 shadow-comic-md">
      {!isPending ? (
        <>
          {writers.length > 0 && (
            <>
              <CreditsRow
                label="Writer"
                pluralLabel="Writers"
                contributors={writers}
              />
            </>
          )}
          {artists.length > 0 && (
            <CreditsRow
              label="Artist"
              pluralLabel="Artists"
              contributors={artists}
            />
          )}
        </>
      ) : (
        <>
          <Skeleton size="sm" className="w-20" />
          <Skeleton size="sm" className="w-40" />
          <Skeleton size="sm" className="w-20" />
          <Skeleton size="sm" className="w-30" />
        </>
      )}
    </Card>
  );
};
