'use client';

import {
  GraphCtx,
  type InitialViewport,
} from '@components/graph/graph-context';
import { IssueSheet, IssueSheetOrigin } from '@components/issues/issue-sheet';
import { Main } from '@components/layout';
import { TextBounce } from '@components/text-bounce';
import { useQueryState } from '@hooks/use-query-state';
import { ReactFlowProvider } from '@xyflow/react';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

export { useGraphCtx } from '@components/graph/graph-context';
export type {
  GraphContext,
  InitialViewport,
} from '@components/graph/graph-context';

const GraphFlow = dynamic(() => import('@components/graph/graph-flow'), {
  ssr: false,
  loading: () => <GraphViewFallback />,
});

export const GraphView: React.FC<{ initial: InitialViewport }> = ({
  initial,
}) => {
  const [selectedIssue, setSelectedIssue] = useQueryState<Nullable<string>>(
    'sheet',
    null,
  );

  return (
    <Main className="relative touch-none p-0">
      <GraphCtx.Provider
        value={{
          selectedIssue: { get: selectedIssue, set: setSelectedIssue },
        }}
      >
        <ReactFlowProvider>
          <Suspense fallback={<GraphViewFallback />}>
            <GraphFlow initial={initial} />
          </Suspense>
          <IssueSheet
            issueUuid={selectedIssue ?? ''}
            open={!!selectedIssue}
            onOpenChange={(open) => !open && setSelectedIssue(null)}
            from={IssueSheetOrigin.Graph}
          />
        </ReactFlowProvider>
      </GraphCtx.Provider>
    </Main>
  );
};

export const GraphViewFallback: React.FC = () => (
  <div className="flex h-full w-full items-center justify-center p-8">
    <TextBounce size="lg">Loading</TextBounce>
  </div>
);
