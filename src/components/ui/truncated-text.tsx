import { Tooltip, TooltipContent, TooltipProps } from '@components/ui/tooltip';
import { cn } from '@lib/utils';
import { Slot } from '@radix-ui/react-slot';
import { TooltipContentProps, TooltipTrigger } from '@radix-ui/react-tooltip';
import { useEffect, useRef, useState } from 'react';

export interface ITruncatedTextProps extends React.ComponentPropsWithoutRef<'div'> {
  className?: string;
  tooltipProps?: TooltipProps;
  tooltipContentProps?: TooltipContentProps;
}

export const TruncatedText: React.FC<ITruncatedTextProps> = ({
  className,
  children,
  tooltipProps,
  tooltipContentProps,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const wrapper = ref.current;
    if (!wrapper) return;

    const checkTruncation = () => {
      const child = wrapper.firstElementChild as Nullable<HTMLElement>;
      if (!child) return;

      setIsTruncated(child.scrollWidth > child.clientWidth);
    };
    checkTruncation();

    const resizeObserver = new ResizeObserver(checkTruncation);
    resizeObserver.observe(wrapper);

    return () => resizeObserver.disconnect();
  }, []);

  const content =
    typeof children === 'string' ? (
      <p className="truncate">{children}</p>
    ) : (
      <Slot className="truncate">{children}</Slot>
    );

  return (
    <div ref={ref} className={cn(className, 'w-fit max-w-full')}>
      {isTruncated ? (
        <Tooltip {...tooltipProps}>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent {...tooltipContentProps} />
        </Tooltip>
      ) : (
        content
      )}
    </div>
  );
};
