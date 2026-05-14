export type GraphEdge = {
  uuid: string;
  source: string;
  target: string;
};

export type LodLevel = 'cluster' | 'detail';

export type Position = { x: number; y: number };

export type DetailNode = {
  kind: 'detail';
  uuid: string;
  position: Position;
  communityId: number;
  componentId: number;
  seriesUuid: Nullable<string>;
  seriesDisplayTitle: Nullable<string>;
  data: {
    title: string;
    publishedAt: Date;
    coverUrl: Nullable<string>;
  };
};

export type ClusterNode = {
  kind: 'cluster';
  communityId: number;
  componentId: number;
  position: Position;
  bbox: { xMin: number; xMax: number; yMin: number; yMax: number };
  nodeCount: number;
};

export type WindowNode = DetailNode | ClusterNode;

export type GetWindowQuery = {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  visibleXMin?: number;
  visibleXMax?: number;
  visibleYMin?: number;
  visibleYMax?: number;
  componentId?: number;
  maxNodes?: number;
};

export type GetWindowResponse = {
  lodLevel: LodLevel;
  nodes: WindowNode[];
  edges: GraphEdge[];
  meta: {
    truncated: boolean;
    totalInWindow: number;
  };
};

export type GraphBounds = {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
};

export type GetMetaResponse = {
  bounds: GraphBounds;
};
