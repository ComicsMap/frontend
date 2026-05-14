'use client';

import { ClusterNode } from '@components/graph/cluster-node';
import { GraphActions } from '@components/graph/graph-actions';
import { IssueNode } from '@components/graph/issue-node';
import { SeriesNode } from '@components/graph/series-node';
import { IssueSheet, IssueSheetOrigin } from '@components/issues/issue-sheet';
import { TextBounce } from '@components/text-bounce';
import { useDebouncedCallback } from '@hooks/use-debounce';
import { useGraphWindow } from '@hooks/use-graph-window';
import { useQueryState } from '@hooks/use-query-state';
import { SCALE_X, SCALE_Y } from '@services/graph/graph.constants';
import { metaOptions } from '@services/graph/graph.options';
import { retrieveIssueOptions } from '@services/issues/issues.options';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Edge,
  MarkerType,
  Node,
  NodeMouseHandler,
  ReactFlow,
  ReactFlowProvider,
  useOnViewportChange,
  useReactFlow,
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

const SERIES_PADDING = 24;
const ISSUE_NODE_WIDTH = 96;
const ISSUE_NODE_HEIGHT = 128;
const TRANSLATE_PADDING = 200;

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

  const flowNodes: Node[] = useMemo(() => {
    if (lodLevel === 'cluster') {
      return clusterNodes.map((c) => ({
        id: `cluster-${c.componentId}-${c.communityId}`,
        type: 'cluster',
        position: { x: c.position.x * SCALE_X, y: c.position.y * SCALE_Y },
        data: {
          communityId: c.communityId,
          componentId: c.componentId,
          nodeCount: c.nodeCount,
        },
        draggable: false,
        selectable: false,
      }));
    }

    const issues = Array.from(detailNodes.values());

    const seriesGroups = new Map<
      string,
      { title: string; xMin: number; xMax: number; yMin: number; yMax: number }
    >();
    for (const n of issues) {
      if (!n.seriesUuid) continue;
      const x = n.position.x * SCALE_X;
      const y = n.position.y * SCALE_Y;
      const existing = seriesGroups.get(n.seriesUuid);
      if (existing) {
        existing.xMin = Math.min(existing.xMin, x);
        existing.xMax = Math.max(existing.xMax, x);
        existing.yMin = Math.min(existing.yMin, y);
        existing.yMax = Math.max(existing.yMax, y);
      } else {
        seriesGroups.set(n.seriesUuid, {
          title: n.seriesDisplayTitle ?? '',
          xMin: x,
          xMax: x,
          yMin: y,
          yMax: y,
        });
      }
    }

    const seriesIssueCount = new Map<string, number>();
    for (const n of issues) {
      if (!n.seriesUuid) continue;
      seriesIssueCount.set(
        n.seriesUuid,
        (seriesIssueCount.get(n.seriesUuid) ?? 0) + 1,
      );
    }

    const groupNodes: Node[] = Array.from(seriesGroups.entries())
      .filter(([uuid]) => (seriesIssueCount.get(uuid) ?? 0) >= 2)
      .map(([uuid, bbox]) => ({
        id: `series-${uuid}`,
        type: 'series',
        position: {
          x: bbox.xMin - SERIES_PADDING,
          y: bbox.yMin - SERIES_PADDING,
        },
        data: {
          title: bbox.title,
          issueCount: seriesIssueCount.get(uuid) ?? 0,
        },
        style: {
          width: bbox.xMax - bbox.xMin + ISSUE_NODE_WIDTH + SERIES_PADDING * 2,
          height:
            bbox.yMax - bbox.yMin + ISSUE_NODE_HEIGHT + SERIES_PADDING * 2,
        },
        selectable: false,
        draggable: false,
      }));

    const issueNodes: Node[] = issues.map((n) => {
      const x = n.position.x * SCALE_X;
      const y = n.position.y * SCALE_Y;
      const groupBbox =
        n.seriesUuid && (seriesIssueCount.get(n.seriesUuid) ?? 0) >= 2
          ? seriesGroups.get(n.seriesUuid)
          : undefined;

      if (groupBbox && n.seriesUuid)
        return {
          id: n.uuid,
          type: 'issue',
          parentId: `series-${n.seriesUuid}`,
          extent: 'parent' as const,
          position: {
            x: x - groupBbox.xMin + SERIES_PADDING,
            y: y - groupBbox.yMin + SERIES_PADDING,
          },
          data: {
            uuid: n.uuid,
            title: n.data.title,
            publishedAt: n.data.publishedAt,
            coverUrl: n.data.coverUrl,
          },
        };

      return {
        id: n.uuid,
        type: 'issue',
        position: { x, y },
        data: {
          uuid: n.uuid,
          title: n.data.title,
          publishedAt: n.data.publishedAt,
          coverUrl: n.data.coverUrl,
        },
      };
    });

    return [...groupNodes, ...issueNodes];
  }, [lodLevel, clusterNodes, detailNodes]);

  const flowEdges: Edge[] = useMemo(() => {
    if (lodLevel !== 'detail') return [];
    const visibleIds = detailNodes;
    return Array.from(edges.values())
      .filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target))
      .map((e) => ({ id: e.uuid, source: e.source, target: e.target }));
  }, [lodLevel, edges, detailNodes]);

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
