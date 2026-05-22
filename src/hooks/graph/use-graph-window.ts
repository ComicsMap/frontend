'use client';

import {
  ClusterNode,
  DetailNode,
  GraphEdge,
  LodLevel,
} from '@comics-map/shared/types';
import { useDebouncedCallback } from '@hooks/use-debounce';
import {
  SCALE_X,
  SCALE_Y,
  TILE_PREFETCH_RINGS,
  TILE_REFETCH_RING,
  TILE_SIZE_X,
  TILE_SIZE_Y,
  TILE_VELOCITY_MAX,
  TILE_VELOCITY_MAX_EXTRA_RINGS,
  TILE_VELOCITY_MIN,
  VIEWPORT_DEBOUNCE_MS,
  WINDOW_MAX_NODES,
} from '@services/graph/graph.constants';
import { windowOptions } from '@services/graph/graph.options';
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

interface Velocity {
  vx: number;
  vy: number;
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
  timestamp: number;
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

/**
 * Detect a zoom-only change between two rects. When the rect width/height
 * changes appreciably, the implied velocity is meaningless (it's a scale
 * change, not a pan), so callers should ignore it.
 */
const isZoomChange = (a: VisibleRect, b: VisibleRect): boolean => {
  const wa = a.xMax - a.xMin;
  const wb = b.xMax - b.xMin;
  const ha = a.yMax - a.yMin;
  const hb = b.yMax - b.yMin;
  return Math.abs(wa - wb) / wa > 0.01 || Math.abs(ha - hb) / ha > 0.01;
};

const computeVelocity = (
  prev: VisibleRect,
  prevTs: number,
  next: VisibleRect,
  nextTs: number,
): Velocity => {
  const dt = nextTs - prevTs;
  if (dt <= 0 || isZoomChange(prev, next)) return { vx: 0, vy: 0 };
  const dx = (next.xMin + next.xMax) / 2 - (prev.xMin + prev.xMax) / 2;
  const dy = (next.yMin + next.yMax) / 2 - (prev.yMin + prev.yMax) / 2;
  return { vx: dx / dt, vy: dy / dt };
};

/**
 * Map a velocity component to extra tiles to add on the leading edge. Returns 0
 * below TILE_VELOCITY_MIN, ramps linearly to TILE_VELOCITY_MAX_EXTRA_RINGS at
 * TILE_VELOCITY_MAX, then caps.
 */
const extraRingsForVelocity = (v: number): number => {
  const abs = Math.abs(v);
  if (abs < TILE_VELOCITY_MIN) return 0;
  const t = Math.min(
    1,
    (abs - TILE_VELOCITY_MIN) / (TILE_VELOCITY_MAX - TILE_VELOCITY_MIN),
  );
  return Math.round(t * TILE_VELOCITY_MAX_EXTRA_RINGS);
};

const computeOuterBox = (visible: VisibleRect, velocity: Velocity): TileBox => {
  const base = computeTileBoxForRect(visible, TILE_PREFETCH_RINGS);
  const extraX = extraRingsForVelocity(velocity.vx);
  const extraY = extraRingsForVelocity(velocity.vy);
  if (velocity.vx > 0) base.ixMax += extraX;
  else if (velocity.vx < 0) base.ixMin -= extraX;
  if (velocity.vy > 0) base.iyMax += extraY;
  else if (velocity.vy < 0) base.iyMin -= extraY;
  return base;
};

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
    const now = performance.now();

    setViewportState((prev) => {
      if (prev && rectWithinTileBox(visible, prev.innerBox))
        return { ...prev, visible, timestamp: now };
      const velocity = prev
        ? computeVelocity(prev.visible, prev.timestamp, visible, now)
        : { vx: 0, vy: 0 };
      const outerBox = computeOuterBox(visible, velocity);
      const innerBox = computeTileBoxForRect(visible, TILE_REFETCH_RING);
      return {
        visible,
        tiles: tilesFromBox(outerBox),
        innerBox,
        timestamp: now,
      };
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

  const queryDataKey = queries.map((q) => q.dataUpdatedAt).join('|');
  const queryData = useMemo(
    () => queries.map((q) => q.data),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [queryDataKey],
  );

  const { detailNodes, clusterNodes, edges, lodLevel } = useMemo(() => {
    const detail = new Map<string, DetailNode>();
    const cluster = new Map<string, ClusterNode>();
    const edgeMap = new Map<string, GraphEdge>();
    let resolvedLod: LodLevel = LodLevel.Detail;

    for (const data of queryData) {
      if (!data) continue;
      if (data.lodLevel === LodLevel.Cluster) {
        resolvedLod = LodLevel.Cluster;
        for (const node of data.nodes) {
          if (node.kind !== LodLevel.Cluster) continue;
          const key = `${node.componentId}-${node.communityId}`;
          if (!cluster.has(key)) cluster.set(key, node);
        }
        continue;
      }
      for (const node of data.nodes) {
        if (node.kind !== LodLevel.Detail) continue;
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
