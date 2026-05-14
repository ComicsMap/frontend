'use client';

import { CreditsSection } from '@components/issues/issue-sheet/sections/credits-section';
import { SynopsisSection } from '@components/issues/issue-sheet/sections/synopsis-section';
import { Button } from '@components/ui/button';
import { Image } from '@components/ui/image';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetProps,
  SheetTitle,
  SheetTrigger,
} from '@components/ui/sheet';
import { Skeleton, SKELETON_ANIMATION_EFFECT } from '@components/ui/skeleton';
import ROUTES from '@constants/routes';
import { cn } from '@lib/utils';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { ContributorRole } from '@services/issues/issues.types';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import Link from 'next/link';
import { createContext, PropsWithChildren, useContext, useMemo } from 'react';

export enum IssueSheetOrigin {
  Graph,
  Library,
  Unknown,
}

export interface IssueSheetContext {
  issueUuid: string;
  from?: IssueSheetOrigin;
}

export const IssueSheetCtx = createContext<Nullable<IssueSheetContext>>(null);

export const useIssueSheetCtx = (): IssueSheetContext => {
  const ctx = useContext(IssueSheetCtx);
  if (!ctx)
    throw new Error(
      'useIssueSheetCtx must be used within an IssueSheetCtx.Provider',
    );
  return ctx;
};

export const IssueSheetContent: React.FC = () => {
  const { issueUuid } = useIssueSheetCtx();
  const { data, isPending, isError } = useQuery(
    retrieveIssueOptions(issueUuid),
  );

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

  if (isError)
    return (
      <SheetContent className="flex flex-col items-center justify-center"></SheetContent>
    );

  return (
    <SheetContent className="overflow-y-auto overflow-x-hidden gap-0">
      <SheetHeader className="p-0 gap-0">
        {!isPending ? (
          <Image
            className="w-auto h-64 object-top"
            src={data.covers[0]?.url}
            alt=""
            width={0}
            height={256}
            sizes="100vw"
          />
        ) : (
          <div className={cn(SKELETON_ANIMATION_EFFECT, 'w-full h-64')} />
        )}

        <div className="px-4 py-2 border-t-2 border-b-2 space-y-0.5">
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

      <div className="flex flex-col gap-4 p-4">
        <CreditsSection />
        <SynopsisSection />
      </div>

      {!isPending && (
        <SheetFooter className="border-t-2 bg-popover [&:not(:has(*))]:hidden">
          <Button className="w-fit" asChild>
            <Link
              href={ROUTES.graph({
                x: data.position?.x,
                y: data.position?.y,
                zoom: 1,
              })}
            >
              View in Graph
            </Link>
          </Button>
        </SheetFooter>
      )}
    </SheetContent>
  );
};

interface IssueSheetProps extends PropsWithChildren, SheetProps {
  issueUuid: IssueSheetContext['issueUuid'];
  from?: IssueSheetContext['from'];
}

export const IssueSheet: React.FC<IssueSheetProps> = ({
  issueUuid,
  from = IssueSheetOrigin.Unknown,
  open,
  onOpenChange,
  children,
}) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    {!!children && <SheetTrigger asChild>{children}</SheetTrigger>}
    <IssueSheetCtx.Provider value={{ issueUuid, from }}>
      <IssueSheetContent />
    </IssueSheetCtx.Provider>
  </Sheet>
);
