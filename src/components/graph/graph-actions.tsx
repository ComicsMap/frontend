import { Button } from '@components/ui/button';
import { ButtonGroup } from '@components/ui/button-group';
import { cn } from '@lib/utils';
import { LocateFixed, Minus, Plus } from 'lucide-react';

export interface GraphActionsProps {
  className?: string;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onLocate: () => void;
}

export const GraphActions: React.FC<GraphActionsProps> = ({
  className,
  onZoomIn,
  onZoomOut,
  onLocate,
}) => (
  <ButtonGroup
    className={cn('absolute right-8 bottom-8', className)}
    orientation="vertical"
  >
    <Button size="icon-xl" onClick={onZoomIn}>
      <Plus />
    </Button>
    <Button size="icon-xl" onClick={onZoomOut}>
      <Minus />
    </Button>
    <Button size="icon-xl" onClick={onLocate}>
      <LocateFixed />
    </Button>
  </ButtonGroup>
);
