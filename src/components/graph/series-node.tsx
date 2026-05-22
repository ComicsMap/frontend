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
      'bg-comic-paper/30 rounded-2xl border-2 border-dashed',
      'pointer-events-none',
    )}
  >
    <span className="font-heading bg-card shadow-comic-sm absolute -top-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-sm border-2 px-2 py-0.5 text-xs tracking-wide uppercase">
      {data.title}
    </span>
  </div>
);
