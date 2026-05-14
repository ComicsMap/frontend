import { cn } from '@lib/utils';
import type { ClusterNode as ClusterNodeData } from '@services/graph/graph.types';
import type { Node, NodeProps } from '@xyflow/react';

export type ClusterNode = Node<
  Pick<ClusterNodeData, 'communityId' | 'componentId' | 'nodeCount'>,
  'cluster'
>;

export type ClusterNodeProps = NodeProps<ClusterNode>;

export const ClusterNode: React.FC<ClusterNodeProps> = ({ data }) => {
  const scale = Math.sqrt(data.nodeCount);

  return (
    <div
      className={cn(
        'flex items-center justify-center',
        'rounded-full border-2 shadow-comic-md bg-background',
        'h-24 w-24 text-center select-none',
      )}
      style={{ scale }}
    >
      <div className="flex flex-col">
        <span className="font-heading text-2xl">{data.nodeCount}</span>
        <span className="text-xs text-muted-foreground">issues</span>
      </div>
    </div>
  );
};
