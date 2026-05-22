'use client';

import CoverFallback from '@assets/images/cover_fallback.jpeg';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@components/ui/carousel';
import { Image } from '@components/ui/image';
import { Skeleton } from '@components/ui/skeleton';
import { cn } from '@lib/utils';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { CoverWithContributors } from '@services/issues/issues.types';
import {
  getCoverAlt,
  populateCoverContributors,
} from '@services/issues/issues.utils';
import { useQuery } from '@tanstack/react-query';

interface CoversSectionProps extends React.ComponentProps<'div'> {
  issueUuid: string;
  onCoverClick?: (coverUuid: string) => void;
}

export const CoversSection: React.FC<CoversSectionProps> = ({
  className,
  issueUuid,
  onCoverClick,
  ...props
}) => {
  const { data, isPending } = useQuery(retrieveIssueOptions(issueUuid));

  const coversWithContributors: CoverWithContributors[] =
    data?.covers.map((cover) =>
      populateCoverContributors(cover, data.contributors),
    ) ?? [];

  if (!isPending && !coversWithContributors.length) return null;

  return (
    <div className={cn('flex flex-col', className)} {...props}>
      <div className="flex items-center justify-between">
        <h3 className="text-xl">Covers</h3>
        {coversWithContributors?.length > 1 && (
          <span className="text-muted-foreground text-sm">
            {coversWithContributors.length} Covers
          </span>
        )}
      </div>
      <Carousel
        opts={{ direction: 'ltr', align: 'center' }}
        className="mask-[linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)]"
      >
        <CarouselContent className="px-4 py-2">
          {isPending
            ? Array.from({ length: 3 }).map((_, index) => (
                <CarouselItem key={index} className="basis-auto">
                  <Skeleton className="h-48 w-32" />
                </CarouselItem>
              ))
            : coversWithContributors?.map((cover) => (
                <CarouselItem
                  key={cover.uuid}
                  className="basis-auto cursor-pointer"
                  onClick={() => onCoverClick?.(cover.uuid)}
                >
                  <Image
                    className="shadow-comic-md translate-hover-sm h-48 w-fit border-2"
                    height={192}
                    width={0}
                    fallback={CoverFallback}
                    sizes="20vw"
                    src={cover.url}
                    alt={getCoverAlt(cover)}
                  />
                </CarouselItem>
              ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};
