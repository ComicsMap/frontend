'use client';

import { Dialog as SheetPrimitive } from 'radix-ui';
import * as React from 'react';

import { Button } from '@components/ui/button';
import { cn } from '@lib/utils';
import { XIcon } from 'lucide-react';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SheetProps extends React.ComponentProps<
  typeof SheetPrimitive.Root
> {}

export const Sheet: React.FC<SheetProps> = ({ ...props }) => (
  <SheetPrimitive.Root data-slot="sheet" {...props} />
);

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SheetTriggerProps extends React.ComponentProps<
  typeof SheetPrimitive.Trigger
> {}

export const SheetTrigger: React.FC<SheetTriggerProps> = ({ ...props }) => (
  <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
);

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SheetCloseProps extends React.ComponentProps<
  typeof SheetPrimitive.Close
> {}

export const SheetClose: React.FC<SheetCloseProps> = ({ ...props }) => (
  <SheetPrimitive.Close data-slot="sheet-close" {...props} />
);

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SheetOverlayProps extends React.ComponentProps<
  typeof SheetPrimitive.Overlay
> {}

export const SheetOverlay: React.FC<SheetOverlayProps> = ({
  className,
  ...props
}) => (
  <SheetPrimitive.Overlay
    data-slot="sheet-overlay"
    className={cn(
      'fixed inset-0 z-50 bg-black/20 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0',
      className,
    )}
    {...props}
  />
);

export interface SheetContentProps extends React.ComponentProps<
  typeof SheetPrimitive.Content
> {
  side?: 'top' | 'right' | 'bottom' | 'left';
  showCloseButton?: boolean;
}

export const SheetContent: React.FC<SheetContentProps> = ({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  ...props
}) => (
  <SheetPortal>
    <SheetOverlay />
    <SheetPrimitive.Content
      data-slot="sheet-content"
      data-side={side}
      className={cn(
        'fixed z-50 flex flex-col gap-4 bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t-4 data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r-4 data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l-4 data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b-4 data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-[side=bottom]:data-open:slide-in-from-bottom-10 data-[side=left]:data-open:slide-in-from-left-10 data-[side=right]:data-open:slide-in-from-right-10 data-[side=top]:data-open:slide-in-from-top-10 data-closed:animate-out data-closed:fade-out-0 data-[side=bottom]:data-closed:slide-out-to-bottom-10 data-[side=left]:data-closed:slide-out-to-left-10 data-[side=right]:data-closed:slide-out-to-right-10 data-[side=top]:data-closed:slide-out-to-top-10',
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <SheetPrimitive.Close data-slot="sheet-close" asChild>
          <Button
            variant="secondary"
            className="absolute top-3 right-3 rounded-full"
            size="icon-sm"
            comicShadow="none"
            hoverTransform="none"
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </Button>
        </SheetPrimitive.Close>
      )}
    </SheetPrimitive.Content>
  </SheetPortal>
);

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SheetHeaderProps extends React.ComponentProps<'div'> {}

export const SheetHeader: React.FC<SheetHeaderProps> = ({
  className,
  ...props
}) => (
  <div
    data-slot="sheet-header"
    className={cn('flex flex-col gap-0.5 p-4', className)}
    {...props}
  />
);

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SheetFooterProps extends React.ComponentProps<'div'> {}

export const SheetFooter: React.FC<SheetFooterProps> = ({
  className,
  ...props
}) => (
  <div
    data-slot="sheet-footer"
    className={cn('mt-auto flex flex-col gap-2 p-4', className)}
    {...props}
  />
);

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SheetTitleProps extends React.ComponentProps<
  typeof SheetPrimitive.Title
> {}

export const SheetTitle: React.FC<SheetTitleProps> = ({
  className,
  ...props
}) => (
  <SheetPrimitive.Title
    data-slot="sheet-title"
    className={cn(
      'font-heading text-base font-medium text-foreground',
      className,
    )}
    {...props}
  />
);

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SheetDescriptionProps extends React.ComponentProps<
  typeof SheetPrimitive.Description
> {}

export const SheetDescription: React.FC<SheetDescriptionProps> = ({
  className,
  ...props
}) => (
  <SheetPrimitive.Description
    data-slot="sheet-description"
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
);
