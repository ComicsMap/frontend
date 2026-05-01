'use client';

import type { GraphEdge, GraphNode } from '@services/graph/graph.types';
import type { Edge, Node } from '@xyflow/react';
import ELK, { type ElkNode } from 'elkjs/lib/elk.bundled.js';
import { useEffect, useState } from 'react';

const elk = new ELK();

const ELK_OPTIONS = {
  'elk.algorithm': 'layered',
  'elk.direction': 'RIGHT',
  'elk.layered.spacing.nodeNodeBetweenLayers': '96',
  'elk.spacing.nodeNode': '64',
};

const NODE_WIDTH = 64;
const NODE_HEIGHT = 128;

export const useElkLayout = (
  nodes: GraphNode[],
  edges: GraphEdge[],
): { nodes: Node[]; edges: Edge[]; isComputingLayout: boolean } => {
  const [layoutedNodes, setLayoutedNodes] = useState<Node[]>([]);
  const [isComputingLayout, setIsLayouting] = useState(false);

  const nodesKey = nodes.map((n) => n.uuid).join(',');
  const edgesKey = edges.map((e) => e.uuid).join(',');

  useEffect(() => {
    if (nodes.length === 0) {
      setLayoutedNodes([]);
      return;
    }

    setIsLayouting(true);

    const elkGraph: ElkNode = {
      id: 'root',
      layoutOptions: ELK_OPTIONS,
      children: nodes.map((n) => ({
        id: n.uuid,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
      })),
      edges: edges.map((e) => ({
        id: e.uuid,
        sources: [e.source],
        targets: [e.target],
      })),
    };

    elk.layout(elkGraph).then((result) => {
      const positioned = (result.children ?? []).map((elkNode) => ({
        id: elkNode.id,
        type: 'issue' as const,
        position: { x: elkNode.x ?? 0, y: elkNode.y ?? 0 },
        data: nodes.find((n) => n.uuid === elkNode.id)!.data,
      }));
      setLayoutedNodes(positioned);
      setIsLayouting(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodesKey, edgesKey]);

  const flowEdges: Edge[] = edges.map((e) => ({
    id: e.uuid,
    source: e.source,
    target: e.target,
  }));

  return { nodes: layoutedNodes, edges: flowEdges, isComputingLayout };
};
