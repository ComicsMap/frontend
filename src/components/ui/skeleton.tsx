import { cn } from '@lib/utils';
import { cva, VariantProps } from 'class-variance-authority';

export const SKELETON_ANIMATION_EFFECT =
  'animate-shimmer bg-size-[800px_100%] bg-[linear-gradient(90deg,#e8d5a3_0%,#fdf6e3_40%,#e8d5a3_80%)]';

const skeletonVariants = cva(cn(SKELETON_ANIMATION_EFFECT, 'border-2'), {
  variants: {
    size: {
      xs: 'h-4',
      sm: 'h-5',
      base: 'h-6',
      lg: 'h-7',
      xl: 'h-7',
      '2xl': 'h-8',
      '3xl': 'h-9',
      '4xl': 'h-10',
    },
  },
  defaultVariants: {
    size: 'base',
  },
});

export interface SkeletonProps
  extends React.ComponentProps<'div'>, VariantProps<typeof skeletonVariants> {}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  size,
  ...props
}) => (
  <div
    data-slot="skeleton"
    className={cn(skeletonVariants({ size }), className)}
    {...props}
  />
);
