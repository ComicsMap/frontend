import {
  IssueSheetOrigin,
  useIssueSheetCtx,
} from '@components/issues/issue-sheet';
import { Button } from '@components/ui/button';
import { SheetFooter, SheetFooterProps } from '@components/ui/sheet';
import ROUTES from '@constants/routes';
import { cn } from '@lib/utils';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

type IssueSheetFooterProps = SheetFooterProps;

export const IssueSheetFooter: React.FC<IssueSheetFooterProps> = ({
  className,
  ...props
}) => {
  const { issueUuid, from } = useIssueSheetCtx();
  const { data, isPending } = useQuery(retrieveIssueOptions(issueUuid));

  if (!isPending && !data) return null;

  return (
    <SheetFooter
      className={cn('bg-popover border-t-2 [&:not(:has(*))]:hidden', className)}
      {...props}
    >
      {from !== IssueSheetOrigin.Graph && (
        <Button className="w-fit" asChild>
          <Link
            href={ROUTES.graph({
              x: data!.position?.x,
              y: data!.position?.y,
              zoom: 1,
            })}
          >
            View in Graph
          </Link>
        </Button>
      )}
    </SheetFooter>
  );
};
