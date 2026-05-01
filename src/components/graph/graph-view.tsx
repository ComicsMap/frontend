'use client';

import { IssueNode } from '@components/graph/issue-node';
import { TextBounce } from '@components/text-bounce';
import { Button } from '@components/ui/button';
import { ButtonGroup } from '@components/ui/button-group';
import { useElkLayout } from '@hooks/use-elk-layout';
import { subgraphOptions } from '@services/graph/graph.options';
import { useSuspenseQuery } from '@tanstack/react-query';
import {
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { LocateFixed, Minus, Plus } from 'lucide-react';
import { ComponentProps, createContext, Suspense, useContext } from 'react';

export interface GraphContext {
  issueUuid: string;
}

const GraphCtx = createContext<Nullable<GraphContext>>(null);

const fitViewOptions = (
  issueUuid: string,
): ComponentProps<typeof ReactFlow>['fitViewOptions'] => ({
  maxZoom: 1.5,
  minZoom: 1,
  nodes: [{ id: issueUuid }],
});

export const useGraphCtx = (): GraphContext => {
  const ctx = useContext(GraphCtx);
  if (!ctx)
    throw new Error('useGraphCtx must be used within a GraphCtx.Provider');
  return ctx;
};

const nodeTypes = { issue: IssueNode };

const GraphFlow: React.FC = () => {
  const { issueUuid } = useGraphCtx();
  const { data } = useSuspenseQuery(
    subgraphOptions({
      issueUuid,
    }),
  );

  const { nodes, edges } = useElkLayout(data?.nodes ?? [], data?.edges ?? []);

  const { zoomIn, zoomOut, fitView } = useReactFlow();

  const handleZoomIn = () => zoomIn();
  const handleZoomOut = () => zoomOut();
  const handleLocate = () => fitView(fitViewOptions(issueUuid));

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
        fitViewOptions={fitViewOptions(issueUuid)}
      />
      <ButtonGroup className="absolute bottom-8 right-8" orientation="vertical">
        <Button size="icon-xl" onClick={handleZoomIn}>
          <Plus />
        </Button>
        <Button size="icon-xl" onClick={handleZoomOut}>
          <Minus />
        </Button>
        <Button size="icon-xl" onClick={handleLocate}>
          <LocateFixed />
        </Button>
      </ButtonGroup>
    </>
  );
};

export const GraphView: React.FC<{ issueUuid: string }> = ({ issueUuid }) => {
  return (
    <main className="w-full h-full touch-none bg-halftone-radial relative">
      <GraphCtx.Provider value={{ issueUuid }}>
        <ReactFlowProvider>
          <Suspense fallback={<GraphViewFallback />}>
            <GraphFlow />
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
