import { useIssueSheetCtx } from '@components/issues/issue-sheet';
import { CoversSection } from '@components/issues/issue-sheet/sections/covers-section';
import { CreditsSection } from '@components/issues/issue-sheet/sections/credits-section';
import { SynopsisSection } from '@components/issues/issue-sheet/sections/synopsis-section';
import { cn } from '@lib/utils';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { useQuery } from '@tanstack/react-query';

type IssueSheetMainProps = React.ComponentProps<'div'>;

export const IssueSheetMain: React.FC<IssueSheetMainProps> = ({
  className,
  ...props
}) => {
  const { issueUuid, selectedCoverIndex } = useIssueSheetCtx();
  const { data, isPending } = useQuery(retrieveIssueOptions(issueUuid));

  const handleCoverClick = (coverUuid: string) => {
    const coverIndex = data?.covers.findIndex(
      (cover) => cover.uuid === coverUuid,
    );
    if (coverIndex !== undefined && coverIndex >= 0)
      selectedCoverIndex.set(coverIndex);
  };

  if (!isPending && !data) return null;

  return (
    <div
      className={cn(
        'flex flex-col gap-4 overflow-auto p-4 *:shrink-0',
        className,
      )}
      {...props}
    >
      <CreditsSection issueUuid={issueUuid} />
      <CoversSection issueUuid={issueUuid} onCoverClick={handleCoverClick} />
      <SynopsisSection issueUuid={issueUuid} />
    </div>
  );
};
