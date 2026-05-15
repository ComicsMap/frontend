'use client';

import { useDebouncedCallback } from '@hooks/use-debounce';
import {
  SCALE_X,
  SCALE_Y,
  TILE_PREFETCH_RINGS,
  TILE_SIZE_X,
  TILE_SIZE_Y,
  VIEWPORT_DEBOUNCE_MS,
  WINDOW_MAX_NODES,
} from '@services/graph/graph.constants';
import { windowOptions } from '@services/graph/graph.options';
import type {
  ClusterNode,
  DetailNode,
  GraphEdge,
  LodLevel,
} from '@services/graph/graph.types';
import { useQueries } from '@tanstack/react-query';
import { useReactFlow } from '@xyflow/react';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface UseGraphWindowResult {
  detailNodes: Map<string, DetailNode>;
  clusterNodes: ClusterNode[];
  edges: Map<string, GraphEdge>;
  lodLevel: LodLevel;
  isLoading: boolean;
  isFetching: boolean;
  /**
   * Re-evaluate the visible viewport and refresh the active tile set. Already
   * debounced internally — safe to call from a viewport change handler.
   */
  onViewportChange: () => void;
}

interface VisibleRect {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

interface TileCoord {
  ix: number;
  iy: number;
}

interface ViewportState {
  visible: VisibleRect;
  tiles: TileCoord[];
}

const getVisibleWorldRect = (
  containerEl: Nullable<HTMLElement>,
  viewport: { x: number; y: number; zoom: number },
): Nullable<VisibleRect> => {
  if (!containerEl) return null;
  const rect = containerEl.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;

  const worldWidth = rect.width / viewport.zoom / SCALE_X;
  const worldHeight = rect.height / viewport.zoom / SCALE_Y;
  const xMin = -viewport.x / viewport.zoom / SCALE_X;
  const yMin = -viewport.y / viewport.zoom / SCALE_Y;

  return { xMin, xMax: xMin + worldWidth, yMin, yMax: yMin + worldHeight };
};

const computeTilesForRect = (visible: VisibleRect): TileCoord[] => {
  const ixMin = Math.floor(visible.xMin / TILE_SIZE_X) - TILE_PREFETCH_RINGS;
  const ixMax = Math.floor(visible.xMax / TILE_SIZE_X) + TILE_PREFETCH_RINGS;
  const iyMin = Math.floor(visible.yMin / TILE_SIZE_Y) - TILE_PREFETCH_RINGS;
  const iyMax = Math.floor(visible.yMax / TILE_SIZE_Y) + TILE_PREFETCH_RINGS;

  const tiles: TileCoord[] = [];
  for (let ix = ixMin; ix <= ixMax; ix++)
    for (let iy = iyMin; iy <= iyMax; iy++) tiles.push({ ix, iy });
  return tiles;
};

const tilesEqual = (a: TileCoord[], b: TileCoord[]): boolean => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++)
    if (a[i].ix !== b[i].ix || a[i].iy !== b[i].iy) return false;
  return true;
};

export const useGraphWindow = (
  containerRef: React.RefObject<Nullable<HTMLElement>>,
  enabled: boolean = true,
): UseGraphWindowResult => {
  const { getViewport } = useReactFlow();
  const [viewportState, setViewportState] =
    useState<Nullable<ViewportState>>(null);

  const recompute = useCallback(() => {
    const visible = getVisibleWorldRect(containerRef.current, getViewport());
    if (!visible) return;
    const tiles = computeTilesForRect(visible);

    setViewportState((prev) => {
      if (prev && tilesEqual(prev.tiles, tiles)) return { ...prev, visible };
      return { visible, tiles };
    });
  }, [containerRef, getViewport]);

  const debouncedRecompute = useDebouncedCallback(
    recompute,
    VIEWPORT_DEBOUNCE_MS,
  );

  useEffect(() => {
    if (!enabled) return;
    recompute();
  }, [enabled, recompute]);

  const visible = viewportState?.visible;
  const tiles = viewportState?.tiles ?? [];

  const queries = useQueries({
    queries: tiles.map((tile) => {
      const xMin = tile.ix * TILE_SIZE_X;
      const xMax = xMin + TILE_SIZE_X;
      const yMin = tile.iy * TILE_SIZE_Y;
      const yMax = yMin + TILE_SIZE_Y;
      return {
        ...windowOptions({
          xMin,
          xMax,
          yMin,
          yMax,
          visibleXMin: visible?.xMin,
          visibleXMax: visible?.xMax,
          visibleYMin: visible?.yMin,
          visibleYMax: visible?.yMax,
          maxNodes: WINDOW_MAX_NODES,
        }),
        enabled: viewportState !== null,
      };
    }),
  });

  const queryData = queries.map((q) => q.data);

  const { detailNodes, clusterNodes, edges, lodLevel } = useMemo(() => {
    const detail = new Map<string, DetailNode>();
    const cluster = new Map<string, ClusterNode>();
    const edgeMap = new Map<string, GraphEdge>();
    let resolvedLod: LodLevel = 'detail';

    for (const data of queryData) {
      if (!data) continue;
      if (data.lodLevel === 'cluster') {
        resolvedLod = 'cluster';
        for (const node of data.nodes) {
          if (node.kind !== 'cluster') continue;
          const key = `${node.componentId}-${node.communityId}`;
          if (!cluster.has(key)) cluster.set(key, node);
        }
        continue;
      }
      for (const node of data.nodes) {
        if (node.kind !== 'detail') continue;
        if (!detail.has(node.uuid)) detail.set(node.uuid, node);
      }
      for (const edge of data.edges)
        if (!edgeMap.has(edge.uuid)) edgeMap.set(edge.uuid, edge);
    }

    return {
      detailNodes: detail,
      clusterNodes: Array.from(cluster.values()),
      edges: edgeMap,
      lodLevel: resolvedLod,
    };
  }, [queryData]);

  const isLoading = queries.some((q) => q.isLoading);
  const isFetching = queries.some((q) => q.isFetching);

  return {
    detailNodes,
    clusterNodes,
    edges,
    lodLevel,
    isLoading,
    isFetching,
    onViewportChange: debouncedRecompute,
  };
};
