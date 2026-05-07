'use client';

import { GraphActions } from '@components/graph/graph-actions';
import { IssueNode } from '@components/graph/issue-node';
import { IssueSheet, IssueSheetOrigin } from '@components/issues/issue-sheet';
import { TextBounce } from '@components/text-bounce';
import { useDebouncedCallback } from '@hooks/use-debounce';
import { useElkLayout } from '@hooks/use-elk-layout';
import { useQueryState } from '@hooks/use-query-state';
import { RequesterError } from '@lib/requester';
import { subgraphOptions } from '@services/graph/graph.options';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import {
  MarkerType,
  Node,
  NodeMouseHandler,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { notFound } from 'next/navigation';
import {
  Component,
  ComponentProps,
  createContext,
  ReactNode,
  Suspense,
  useContext,
} from 'react';

export interface GraphContext {
  rootUuid: string;
  selectedIssue: {
    get: Nullable<string>;
    set: (issueUuid: Nullable<string>) => void;
  };
}

const GraphCtx = createContext<Nullable<GraphContext>>(null);

const fitViewOptions = (
  rootUuid: string,
): ComponentProps<typeof ReactFlow>['fitViewOptions'] => ({
  maxZoom: 1.5,
  minZoom: 1,
  nodes: [{ id: rootUuid }],
});

export const useGraphCtx = (): GraphContext => {
  const ctx = useContext(GraphCtx);
  if (!ctx)
    throw new Error('useGraphCtx must be used within a GraphCtx.Provider');
  return ctx;
};

const nodeTypes = { issue: IssueNode };

class NotFoundBoundary extends Component<
  { children: ReactNode },
  { triggered: boolean }
> {
  state = { triggered: false };

  static getDerivedStateFromError(error: unknown) {
    if (error instanceof RequesterError && error.status === 404) {
      return { triggered: true };
    }
    throw error;
  }

  render() {
    if (this.state.triggered) notFound();
    return this.props.children;
  }
}

const GraphFlow: React.FC = () => {
  const { rootUuid, selectedIssue } = useGraphCtx();
  const { data } = useSuspenseQuery(
    subgraphOptions({
      issueUuid: rootUuid,
    }),
  );
  const queryClient = useQueryClient();

  const prefetchNode = useDebouncedCallback(
    (nodeId: string) =>
      void queryClient.prefetchQuery({
        ...retrieveIssueOptions(nodeId),
        staleTime: 1000 * 10, // 10 seconds
        gcTime: 1000 * 15, // 15 seconds
      }),
    200,
  );

  const { nodes, edges } = useElkLayout(data?.nodes ?? [], data?.edges ?? []);

  const { zoomIn, zoomOut, fitView } = useReactFlow();

  const handleZoomIn = () => zoomIn();
  const handleZoomOut = () => zoomOut();
  const handleLocate = () => fitView(fitViewOptions(rootUuid));

  const handleNodeClick: NodeMouseHandler<Node> = (_, node) => {
    selectedIssue.set(node.id);
  };

  const handleNodeMouseEnter: NodeMouseHandler<Node> = (_, node) => {
    prefetchNode(node.id);
  };

  const handleNodeMouseLeave: NodeMouseHandler<Node> = () => {
    prefetchNode.cancel();
  };

  return (
    <>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        edgesFocusable={false}
        defaultEdgeOptions={{
          type: 'step',
          style: {
            stroke: 'var(--comic-ink)',
            strokeWidth: 2,
            pointerEvents: 'none',
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: 'var(--comic-ink)',
            width: 10,
            height: 10,
          },
          interactionWidth: 0,
        }}
        fitView
        fitViewOptions={fitViewOptions(rootUuid)}
        onNodeClick={handleNodeClick}
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseLeave={handleNodeMouseLeave}
      />
      <GraphActions
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onLocate={handleLocate}
      />
    </>
  );
};

export const GraphView: React.FC<{ rootUuid: string }> = ({ rootUuid }) => {
  const [selectedIssue, setSelectedIssue] = useQueryState<Nullable<string>>(
    'sheet',
    null,
  );

  return (
    <main className="flex-1 touch-none relative">
      <GraphCtx.Provider
        value={{
          rootUuid,
          selectedIssue: { get: selectedIssue, set: setSelectedIssue },
        }}
      >
        <ReactFlowProvider>
          <Suspense fallback={<GraphViewFallback />}>
            <NotFoundBoundary>
              <GraphFlow />
            </NotFoundBoundary>
            <IssueSheet
              issueUuid={selectedIssue ?? ''}
              open={!!selectedIssue}
              onOpenChange={(open) => !open && setSelectedIssue(null)}
              from={IssueSheetOrigin.GRAPH}
            />
          </Suspense>
        </ReactFlowProvider>
      </GraphCtx.Provider>
    </main>
  );
};

export const GraphViewFallback: React.FC = () => (
  <div className="w-full h-full flex justify-center items-center p-8">
    <TextBounce size="lg">Loading</TextBounce>
  </div>
);
