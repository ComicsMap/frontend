import { cn } from '@lib/utils';
import type { Node, NodeProps } from '@xyflow/react';

export type SeriesNodeData = {
  title: string;
  issueCount: number;
};

export type SeriesNode = Node<SeriesNodeData, 'series'>;

export type SeriesNodeProps = NodeProps<SeriesNode>;

export const SeriesNode: React.FC<SeriesNodeProps> = ({ data }) => (
  <div
    className={cn(
      'h-full w-full',
      'rounded-2xl border-2 border-dashed bg-comic-paper/30',
      'pointer-events-none',
    )}
  >
    <span className="absolute left-3 -top-3 px-2 py-0.5 font-heading text-xs uppercase tracking-wide rounded border-2 bg-card shadow-comic-sm">
      {data.title}
    </span>
  </div>
);
