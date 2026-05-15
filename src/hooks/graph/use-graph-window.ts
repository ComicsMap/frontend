'use client';

import { useDebouncedCallback } from '@hooks/use-debounce';
import {
  SCALE_X,
  SCALE_Y,
  TILE_PREFETCH_RINGS,
  TILE_REFETCH_RING,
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

interface TileBox {
  ixMin: number;
  ixMax: number;
  iyMin: number;
  iyMax: number;
}

interface ViewportState {
  visible: VisibleRect;
  tiles: TileCoord[];
  /**
   * Inner ring (TILE_REFETCH_RING) around the visible rect. While the visible
   * rect stays within this box, no refetch is triggered. Crossing it triggers a
   * new tile computation that loads the next outer ring (TILE_PREFETCH_RINGS).
   */
  innerBox: TileBox;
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

const computeTileBoxForRect = (
  visible: VisibleRect,
  ringSize: number,
): TileBox => ({
  ixMin: Math.floor(visible.xMin / TILE_SIZE_X) - ringSize,
  ixMax: Math.floor(visible.xMax / TILE_SIZE_X) + ringSize,
  iyMin: Math.floor(visible.yMin / TILE_SIZE_Y) - ringSize,
  iyMax: Math.floor(visible.yMax / TILE_SIZE_Y) + ringSize,
});

const tilesFromBox = (box: TileBox): TileCoord[] => {
  const tiles: TileCoord[] = [];
  for (let ix = box.ixMin; ix <= box.ixMax; ix++)
    for (let iy = box.iyMin; iy <= box.iyMax; iy++) tiles.push({ ix, iy });
  return tiles;
};

const rectWithinTileBox = (rect: VisibleRect, box: TileBox): boolean => {
  const ixMinVisible = Math.floor(rect.xMin / TILE_SIZE_X);
  const ixMaxVisible = Math.floor(rect.xMax / TILE_SIZE_X);
  const iyMinVisible = Math.floor(rect.yMin / TILE_SIZE_Y);
  const iyMaxVisible = Math.floor(rect.yMax / TILE_SIZE_Y);
  return (
    ixMinVisible >= box.ixMin &&
    ixMaxVisible <= box.ixMax &&
    iyMinVisible >= box.iyMin &&
    iyMaxVisible <= box.iyMax
  );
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

    setViewportState((prev) => {
      if (prev && rectWithinTileBox(visible, prev.innerBox))
        return { ...prev, visible };
      const outerBox = computeTileBoxForRect(visible, TILE_PREFETCH_RINGS);
      const innerBox = computeTileBoxForRect(visible, TILE_REFETCH_RING);
      return { visible, tiles: tilesFromBox(outerBox), innerBox };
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
