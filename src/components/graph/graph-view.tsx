'use client';

import { ClusterNode } from '@components/graph/cluster-node';
import { GraphActions } from '@components/graph/graph-actions';
import { IssueNode } from '@components/graph/issue-node';
import { SeriesNode } from '@components/graph/series-node';
import { IssueSheet, IssueSheetOrigin } from '@components/issues/issue-sheet';
import { TextBounce } from '@components/text-bounce';
import { useFlowElements } from '@hooks/graph/use-flow-elements';
import { useGraphWindow } from '@hooks/graph/use-graph-window';
import { useDebouncedCallback } from '@hooks/use-debounce';
import { useQueryState } from '@hooks/use-query-state';
import { SCALE_X, SCALE_Y } from '@services/graph/graph.constants';
import { metaOptions } from '@services/graph/graph.options';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  MarkerType,
  Node,
  NodeMouseHandler,
  ReactFlow,
  ReactFlowProvider,
  useOnViewportChange,
  useReactFlow,
  type DefaultEdgeOptions,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  createContext,
  Suspense,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface InitialViewport {
  x?: number;
  y?: number;
  zoom?: number;
}

export interface GraphContext {
  selectedIssue: {
    get: Nullable<string>;
    set: (issueUuid: Nullable<string>) => void;
  };
}

const GraphCtx = createContext<Nullable<GraphContext>>(null);

export const useGraphCtx = (): GraphContext => {
  const ctx = useContext(GraphCtx);
  if (!ctx)
    throw new Error('useGraphCtx must be used within a GraphCtx.Provider');
  return ctx;
};

const nodeTypes = {
  issue: IssueNode,
  cluster: ClusterNode,
  series: SeriesNode,
};

const TRANSLATE_PADDING = 200;

const defaultEdgeOptions: DefaultEdgeOptions = {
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
};

const GraphFlow: React.FC<{ initial: InitialViewport }> = ({ initial }) => {
  const { selectedIssue } = useGraphCtx();
  const queryClient = useQueryClient();
  const containerRef = useRef<HTMLDivElement>(null);

  const { x: initialX = 0, y: initialY = 0, zoom: initialZoom = 1.5 } = initial;

  const [hasInitialized, setHasInitialized] = useState(false);
  const {
    detailNodes,
    clusterNodes,
    edges,
    lodLevel,
    onViewportChange: refetchOnViewportChange,
  } = useGraphWindow(containerRef, hasInitialized);

  const meta = useQuery(metaOptions());

  const translateExtent: Optional<[[number, number], [number, number]]> =
    useMemo(() => {
      if (!meta.data) return undefined;
      const { bounds } = meta.data;
      return [
        [
          bounds.xMin * SCALE_X - TRANSLATE_PADDING,
          bounds.yMin * SCALE_Y - TRANSLATE_PADDING,
        ],
        [
          bounds.xMax * SCALE_X + TRANSLATE_PADDING,
          bounds.yMax * SCALE_Y + TRANSLATE_PADDING,
        ],
      ];
    }, [meta.data]);

  const { nodes: flowNodes, edges: flowEdges } = useFlowElements({
    lodLevel,
    detailNodes,
    clusterNodes,
    edges,
  });

  const prefetchNode = useDebouncedCallback(
    (nodeId: string) =>
      void queryClient.prefetchQuery({
        ...retrieveIssueOptions(nodeId),
        staleTime: 1000 * 10,
        gcTime: 1000 * 15,
      }),
    200,
  );

  const { zoomIn, zoomOut, setCenter, setViewport } = useReactFlow();

  useLayoutEffect(() => {
    if (hasInitialized) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const cx = initialX * SCALE_X;
    const cy = initialY * SCALE_Y;

    setViewport({
      x: rect.width / 2 - cx * initialZoom,
      y: rect.height / 2 - cy * initialZoom,
      zoom: initialZoom,
    });
    setHasInitialized(true);
  }, [hasInitialized, initialX, initialY, initialZoom, setViewport]);

  useOnViewportChange({
    onChange: refetchOnViewportChange,
  });

  const handleZoomIn = () => zoomIn();
  const handleZoomOut = () => zoomOut();
  const handleLocate = () =>
    setCenter(initialX, initialY, { zoom: initialZoom, duration: 300 });

  const handleNodeClick: NodeMouseHandler<Node> = (_, node) => {
    if (node.type !== 'issue') return;
    selectedIssue.set(node.id);
  };

  const handleNodeMouseEnter: NodeMouseHandler<Node> = (_, node) => {
    if (node.type !== 'issue') return;
    prefetchNode(node.id);
  };

  const handleNodeMouseLeave: NodeMouseHandler<Node> = () => {
    prefetchNode.cancel();
  };

  return (
    <div ref={containerRef} className="w-full h-full">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        edgesFocusable={false}
        translateExtent={translateExtent}
        defaultEdgeOptions={defaultEdgeOptions}
        onNodeClick={handleNodeClick}
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseLeave={handleNodeMouseLeave}
      />
      <GraphActions
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onLocate={handleLocate}
      />
    </div>
  );
};

export const GraphView: React.FC<{ initial: InitialViewport }> = ({
  initial,
}) => {
  const [selectedIssue, setSelectedIssue] = useQueryState<Nullable<string>>(
    'sheet',
    null,
  );

  return (
    <main className="flex-1 touch-none relative">
      <GraphCtx.Provider
        value={{
          selectedIssue: { get: selectedIssue, set: setSelectedIssue },
        }}
      >
        <ReactFlowProvider>
          <Suspense fallback={<GraphViewFallback />}>
            <GraphFlow initial={initial} />
            <IssueSheet
              issueUuid={selectedIssue ?? ''}
              open={!!selectedIssue}
              onOpenChange={(open) => !open && setSelectedIssue(null)}
              from={IssueSheetOrigin.Graph}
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
