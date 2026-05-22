'use client';

import { IssueSheetFooter } from '@components/issues/issue-sheet/footer';
import { IssueSheetHeader } from '@components/issues/issue-sheet/header';
import { IssueSheetMain } from '@components/issues/issue-sheet/main';
import { Button } from '@components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetProps,
  SheetTrigger,
} from '@components/ui/sheet';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { useQuery } from '@tanstack/react-query';
import { createContext, PropsWithChildren, useContext, useState } from 'react';

export enum IssueSheetOrigin {
  Graph,
  Library,
  Unknown,
}

export interface IssueSheetContext {
  issueUuid: string;
  from?: IssueSheetOrigin;
  selectedCoverIndex: {
    value: number;
    set: (index: number) => void;
  };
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
  const { isPending, isError, error, refetch } = useQuery(
    retrieveIssueOptions(issueUuid),
  );

  if (isError)
    return (
      <SheetContent className="flex flex-col items-center justify-center gap-2">
        <p className="text-muted-foreground text-sm">
          Failed to load issue data. Please try again later.
        </p>
        <Button onClick={() => refetch()}>Retry</Button>
      </SheetContent>
    );

  return (
    <SheetContent className="gap-0 overflow-hidden">
      <IssueSheetHeader className="shrink-0" />

      <IssueSheetMain className="flex-1" />

      {!isPending && <IssueSheetFooter className="shrink-0" />}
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
}) => {
  const [selectedCoverIndex, setSelectedCoverIndex] = useState<number>(0);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {!!children && <SheetTrigger asChild>{children}</SheetTrigger>}
      <IssueSheetCtx.Provider
        value={{
          issueUuid,
          from,
          selectedCoverIndex: {
            value: selectedCoverIndex,
            set: setSelectedCoverIndex,
          },
        }}
      >
        <IssueSheetContent />
      </IssueSheetCtx.Provider>
    </Sheet>
  );
};
