'use client';

import Fallback from '@assets/images/fallback.jpeg';
import { cn } from '@lib/utils';
import NextImage from 'next/image';
import { ComponentProps, ReactNode, useState } from 'react';

type NextImageProps = ComponentProps<typeof NextImage>;
type ImageSrc = NextImageProps['src'];

const isImageSrc = (value: unknown): value is ImageSrc =>
  typeof value === 'string' ||
  (typeof value === 'object' && value !== null && 'src' in value);

export interface ImageProps extends Omit<NextImageProps, 'src'> {
  src?: Nullable<ImageSrc>;
  fallback?: ReactNode | ImageSrc;
}

export const Image: React.FC<ImageProps> = ({
  className,
  fallback = Fallback,
  src,
  width,
  height,
  onError,
  ...props
}) => {
  const [prevSrc, setPrevSrc] = useState(src);
  const [errored, setErrored] = useState(false);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setErrored(false);
  }

  const useFallback = !src || errored;

  if (useFallback && !isImageSrc(fallback)) {
    return <>{fallback ?? null}</>;
  }

  return (
    <NextImage
      className={cn('object-cover object-center', className)}
      width={width}
      height={height}
      {...props}
      src={useFallback ? (fallback as ImageSrc) : src!}
      onError={(e) => {
        setErrored(true);
        onError?.(e);
      }}
    />
  );
};
