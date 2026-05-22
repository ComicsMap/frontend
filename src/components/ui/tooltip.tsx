'use client';

import { Tooltip as TooltipPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@lib/utils';

export type TooltipProviderProps = React.ComponentProps<
  typeof TooltipPrimitive.Provider
>;

export const TooltipProvider: React.FC<TooltipProviderProps> = ({
  delayDuration = 0,
  ...props
}) => (
  <TooltipPrimitive.Provider
    data-slot="tooltip-provider"
    delayDuration={delayDuration}
    {...props}
  />
);

export type TooltipProps = React.ComponentProps<typeof TooltipPrimitive.Root>;

export const Tooltip: React.FC<TooltipProps> = ({ ...props }) => (
  <TooltipPrimitive.Root data-slot="tooltip" {...props} />
);

export type TooltipTriggerProps = React.ComponentProps<
  typeof TooltipPrimitive.Trigger
>;

export const TooltipTrigger: React.FC<TooltipTriggerProps> = ({ ...props }) => (
  <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
);

export const TooltipContent: React.FC<
  React.ComponentProps<typeof TooltipPrimitive.Content>
> = ({ className, sideOffset = 0, children, ...props }) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      data-slot="tooltip-content"
      sideOffset={sideOffset}
      className={cn(
        'bg-tooltip text-tooltip-foreground data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 shadow-comic-sm z-50 inline-flex w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-lg',
        className,
      )}
      {...props}
    >
      {children}
      <TooltipPrimitive.Arrow className="bg-tooltip fill-tooltip border-border z-50 size-2.5 translate-y-[calc(-50%)] rotate-45 in-data-[side=bottom]:border-r in-data-[side=bottom]:border-b in-data-[side=left]:border-r in-data-[side=left]:border-b in-data-[side=right]:border-r in-data-[side=right]:border-b in-data-[side=top]:border-r in-data-[side=top]:border-b" />
    </TooltipPrimitive.Content>
  </TooltipPrimitive.Portal>
);
