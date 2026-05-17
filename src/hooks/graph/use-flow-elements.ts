'use client';

import { SCALE_X, SCALE_Y } from '@services/graph/graph.constants';
import type {
  ClusterNode as ClusterNodeData,
  DetailNode,
  GraphEdge,
  LodLevel,
} from '@services/graph/graph.types';
import type { Edge, Node } from '@xyflow/react';
import { useMemo, useState } from 'react';

const SERIES_PADDING = 24;
const ISSUE_NODE_WIDTH = 96;
const ISSUE_NODE_HEIGHT = 128;

interface UseFlowElementsArgs {
  lodLevel: LodLevel;
  detailNodes: Map<string, DetailNode>;
  clusterNodes: ClusterNodeData[];
  edges: Map<string, GraphEdge>;
}

interface UseFlowElementsResult {
  nodes: Node[];
  edges: Edge[];
}

interface SeriesBbox {
  title: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  count: number;
}

const buildClusterNodes = (
  clusters: ClusterNodeData[],
  cache: Map<string, Node>,
): Node[] => {
  const next: Node[] = [];
  const seen = new Set<string>();
  for (const c of clusters) {
    const id = `cluster::${c.componentId}::${c.communityId}`;
    seen.add(id);
    const x = c.position.x * SCALE_X;
    const y = c.position.y * SCALE_Y;
    const existing = cache.get(id);
    if (
      existing &&
      existing.position.x === x &&
      existing.position.y === y &&
      (existing.data as { nodeCount: number }).nodeCount === c.nodeCount
    ) {
      next.push(existing);
      continue;
    }
    const node: Node = {
      id,
      type: 'cluster',
      position: { x, y },
      data: {
        communityId: c.communityId,
        componentId: c.componentId,
        nodeCount: c.nodeCount,
      },
      draggable: false,
      selectable: false,
    };
    cache.set(id, node);
    next.push(node);
  }
  for (const id of cache.keys()) if (!seen.has(id)) cache.delete(id);
  return next;
};

const computeSeriesBboxes = (
  issues: DetailNode[],
): {
  seriesBbox: Map<string, SeriesBbox>;
  scaled: { x: number; y: number }[];
} => {
  const seriesBbox = new Map<string, SeriesBbox>();
  const scaled: { x: number; y: number }[] = new Array(issues.length);
  for (let i = 0; i < issues.length; i++) {
    const n = issues[i];
    const x = n.position.x * SCALE_X;
    const y = n.position.y * SCALE_Y;
    scaled[i] = { x, y };
    if (!n.seriesUuid) continue;
    const existing = seriesBbox.get(n.seriesUuid);
    if (existing) {
      if (x < existing.xMin) existing.xMin = x;
      if (x > existing.xMax) existing.xMax = x;
      if (y < existing.yMin) existing.yMin = y;
      if (y > existing.yMax) existing.yMax = y;
      existing.count++;
    } else {
      seriesBbox.set(n.seriesUuid, {
        title: n.seriesDisplayTitle ?? '',
        xMin: x,
        xMax: x,
        yMin: y,
        yMax: y,
        count: 1,
      });
    }
  }
  return { seriesBbox, scaled };
};

const buildSeriesNodes = (
  seriesBbox: Map<string, SeriesBbox>,
  cache: Map<string, Node>,
): Node[] => {
  const out: Node[] = [];
  const seen = new Set<string>();
  for (const [uuid, bbox] of seriesBbox) {
    if (bbox.count < 2) continue;
    const id = `series-${uuid}`;
    seen.add(id);
    const x = bbox.xMin - SERIES_PADDING;
    const y = bbox.yMin - SERIES_PADDING;
    const width = bbox.xMax - bbox.xMin + ISSUE_NODE_WIDTH + SERIES_PADDING * 2;
    const height =
      bbox.yMax - bbox.yMin + ISSUE_NODE_HEIGHT + SERIES_PADDING * 2;
    const existing = cache.get(id);
    if (
      existing &&
      existing.position.x === x &&
      existing.position.y === y &&
      existing.style?.width === width &&
      existing.style?.height === height &&
      (existing.data as { issueCount: number }).issueCount === bbox.count
    ) {
      out.push(existing);
      continue;
    }
    const node: Node = {
      id,
      type: 'series',
      position: { x, y },
      data: { title: bbox.title, issueCount: bbox.count },
      style: { width, height },
      selectable: false,
      draggable: false,
    };
    cache.set(id, node);
    out.push(node);
  }
  for (const id of cache.keys()) if (!seen.has(id)) cache.delete(id);
  return out;
};

const buildIssueNodes = (
  issues: DetailNode[],
  scaled: { x: number; y: number }[],
  seriesBbox: Map<string, SeriesBbox>,
  cache: Map<string, Node>,
): Node[] => {
  const out: Node[] = new Array(issues.length);
  const seen = new Set<string>();
  for (let i = 0; i < issues.length; i++) {
    const n = issues[i];
    const { x, y } = scaled[i];
    const group = n.seriesUuid ? seriesBbox.get(n.seriesUuid) : undefined;
    const useGroup = group && group.count >= 2;
    const posX = useGroup ? x - group!.xMin + SERIES_PADDING : x;
    const posY = useGroup ? y - group!.yMin + SERIES_PADDING : y;
    const parentId =
      useGroup && n.seriesUuid ? `series-${n.seriesUuid}` : undefined;

    seen.add(n.uuid);
    const existing = cache.get(n.uuid);
    if (
      existing &&
      existing.position.x === posX &&
      existing.position.y === posY &&
      existing.parentId === parentId &&
      (existing.data as { coverUrl: Nullable<string> }).coverUrl ===
        n.data.coverUrl &&
      (existing.data as { title: string }).title === n.data.title
    ) {
      out[i] = existing;
      continue;
    }
    const node: Node = useGroup
      ? {
          id: n.uuid,
          type: 'issue',
          parentId,
          extent: 'parent' as const,
          position: { x: posX, y: posY },
          data: {
            uuid: n.uuid,
            title: n.data.title,
            publishedAt: n.data.publishedAt,
            coverUrl: n.data.coverUrl,
          },
        }
      : {
          id: n.uuid,
          type: 'issue',
          position: { x: posX, y: posY },
          data: {
            uuid: n.uuid,
            title: n.data.title,
            publishedAt: n.data.publishedAt,
            coverUrl: n.data.coverUrl,
          },
        };
    cache.set(n.uuid, node);
    out[i] = node;
  }
  for (const id of cache.keys()) if (!seen.has(id)) cache.delete(id);
  return out;
};

const buildEdges = (
  edges: Map<string, GraphEdge>,
  detailNodes: Map<string, DetailNode>,
  cache: Map<string, Edge>,
): Edge[] => {
  const next: Edge[] = [];
  const seen = new Set<string>();
  for (const e of edges.values()) {
    if (!detailNodes.has(e.source) || !detailNodes.has(e.target)) continue;
    seen.add(e.uuid);
    const existing = cache.get(e.uuid);
    if (existing) {
      next.push(existing);
      continue;
    }
    const edge: Edge = { id: e.uuid, source: e.source, target: e.target };
    cache.set(e.uuid, edge);
    next.push(edge);
  }
  for (const id of cache.keys()) if (!seen.has(id)) cache.delete(id);
  return next;
};

/**
 * Builds React Flow nodes/edges from a graph window, reusing object identity
 * across renders so memoized node components don't re-render on pan/zoom.
 */
export const useFlowElements = ({
  lodLevel,
  detailNodes,
  clusterNodes,
  edges,
}: UseFlowElementsArgs): UseFlowElementsResult => {
  const [issueCache] = useState(() => new Map<string, Node>());
  const [clusterCache] = useState(() => new Map<string, Node>());
  const [seriesCache] = useState(() => new Map<string, Node>());
  const [edgeCache] = useState(() => new Map<string, Edge>());

  const nodes = useMemo(() => {
    if (lodLevel === 'cluster') {
      issueCache.clear();
      seriesCache.clear();
      return buildClusterNodes(clusterNodes, clusterCache);
    }
    clusterCache.clear();
    const issues = Array.from(detailNodes.values());
    const { seriesBbox, scaled } = computeSeriesBboxes(issues);
    const groupNodes = buildSeriesNodes(seriesBbox, seriesCache);
    const issueNodes = buildIssueNodes(issues, scaled, seriesBbox, issueCache);
    return [...groupNodes, ...issueNodes];
  }, [
    lodLevel,
    clusterNodes,
    detailNodes,
    issueCache,
    clusterCache,
    seriesCache,
  ]);

  const flowEdges = useMemo(() => {
    if (lodLevel !== 'detail') {
      edgeCache.clear();
      return [];
    }
    return buildEdges(edges, detailNodes, edgeCache);
  }, [lodLevel, edges, detailNodes, edgeCache]);

  return { nodes, edges: flowEdges };
};
