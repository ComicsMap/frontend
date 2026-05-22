import { useIssueSheetCtx } from '@components/issues/issue-sheet';
import { Button } from '@components/ui/button';
import { Image } from '@components/ui/image';
import {
  SheetDescription,
  SheetHeader,
  SheetHeaderProps,
  SheetTitle,
} from '@components/ui/sheet';
import { Skeleton, skeletonVariants } from '@components/ui/skeleton';
import { cn } from '@lib/utils';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import {
  getCoverAlt,
  populateCoverContributors,
} from '@services/issues/issues.utils';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ZoomIn } from 'lucide-react';

type IssueSheetHeaderProps = SheetHeaderProps;

export const IssueSheetHeader: React.FC<IssueSheetHeaderProps> = ({
  className,
  ...props
}) => {
  const { issueUuid, selectedCoverIndex } = useIssueSheetCtx();
  const { data, isPending } = useQuery(retrieveIssueOptions(issueUuid));

  const coversWithContributors =
    data?.covers.map((cover) =>
      populateCoverContributors(cover, data.contributors),
    ) ?? [];

  if (!isPending && !data) return null;

  return (
    <SheetHeader className={cn('bg-popover gap-0 p-0', className)} {...props}>
      {!isPending ? (
        <div className="group relative h-64 w-full overflow-hidden">
          <Image
            className="h-64 w-full object-top"
            src={data.covers[selectedCoverIndex.value]?.url}
            alt={getCoverAlt(coversWithContributors[selectedCoverIndex.value])}
            width={0}
            height={256}
            sizes="100vw"
          />
          <span className="font-heading round-lg bg-primary text-primary-foreground shadow-comic-sm absolute bottom-2 left-2 p-1 text-xs">
            {getCoverAlt(coversWithContributors[selectedCoverIndex.value])}
          </span>
          <Button
            className="absolute right-2 bottom-2 translate-y-[calc(100%+0.5rem)] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
            hoverTransform="none"
            comicShadow="none"
            size="xs"
          >
            <ZoomIn />
            Zoom In
          </Button>
        </div>
      ) : (
        <div className={cn(skeletonVariants(), 'h-64 w-full border-none')} />
      )}

      <div className="space-y-0.5 border-t-2 border-b-2 px-4 py-2">
        {!isPending ? (
          <SheetTitle className="text-xl">{data.title}</SheetTitle>
        ) : (
          <Skeleton className="w-3/4" />
        )}
        {!isPending ? (
          <SheetDescription>
            {format(data.publishedAt, 'MMMM d yyyy')}
          </SheetDescription>
        ) : (
          <Skeleton size="sm" className="w-32" />
        )}
      </div>
    </SheetHeader>
  );
};
