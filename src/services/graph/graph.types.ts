import * as Options from '@services/graph/graph.options';

export type GraphNode = {
  uuid: string;
  data: {
    uuid: string;
    slug: string;
    title: string;
    publishedAt: Date;
    coverUrl: Nullable<string>;
  };
};

export type GraphEdge = {
  uuid: string;
  source: string;
  target: string;
};

export type SubgraphOptions = QueryOptionsParams<
  typeof Options.subgraphOptions
>;

export type GetSubgraphQuery = {
  issueUuid: string;
  depth: number;
};

export type GetSubgraphResponse = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};
