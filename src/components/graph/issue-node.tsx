/* eslint-disable @typescript-eslint/no-unused-vars */
import CoverFallback from '@assets/images/cover_fallback.jpeg';
import { Image } from '@components/ui/image';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@components/ui/tooltip';
import { cn } from '@lib/utils';
import { DetailNode } from '@services/graph/graph.types';
import {
  Handle,
  Position,
  type HandleProps,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import { format } from 'date-fns';
import { memo } from 'react';

export type IssueNode = Node<DetailNode['data'], 'issue'>;

export type IssueNodeHandleConfig = Omit<HandleProps, 'id'> & { id: string };

export type IssueNodeProps = NodeProps<IssueNode> &
  Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
    handles?: IssueNodeHandleConfig[];
  };

const DEFAULT_HANDLES: IssueNodeHandleConfig[] = [
  { id: 'source', type: 'source', position: Position.Right },
  { id: 'target', type: 'target', position: Position.Left },
];

const IssueNodeComponent: React.FC<IssueNodeProps> = ({
  className,
  data,
  handles = DEFAULT_HANDLES,
  id: _id,
  type: _type,
  selected: _selected,
  selectable: _selectable,
  isConnectable: _isConnectable,
  positionAbsoluteX: _positionAbsoluteX,
  positionAbsoluteY: _positionAbsoluteY,
  dragging: _dragging,
  zIndex: _zIndex,
  deletable: _deletable,
  sourcePosition: _sourcePosition,
  targetPosition: _targetPosition,
  dragHandle: _dragHandle,
  parentId: _parentId,
  ...props
}) => (
  <>
    {handles.map(({ className: handleClassName, ...handle }) => (
      <Handle
        key={handle.id}
        className={cn('invisible', handleClassName)}
        {...handle}
      />
    ))}
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            className,
            'shadow-comic-md translate-hover-sm cursor-pointer border-2',
          )}
          {...props}
        >
          <Image
            className="h-32 w-auto"
            height={128}
            width={0}
            fallback={CoverFallback}
            sizes="20vw"
            src={data.coverUrl}
            alt={data.title}
          />
        </div>
      </TooltipTrigger>
      <TooltipContent className="flex flex-col items-start">
        <p className="font-heading">{data.title}</p>
        <p className="text-muted-foreground">
          {format(data.publishedAt, 'MMMM d yyyy')}
        </p>
      </TooltipContent>
    </Tooltip>
  </>
);

export const IssueNode = memo(IssueNodeComponent) as typeof IssueNodeComponent;
