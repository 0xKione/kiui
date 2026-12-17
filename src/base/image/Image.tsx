// src/base/image/Image.tsx: a picture, which can be cropped to a fixed shape
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

/** For other image components too, such as `next/image` */
export const imageVariants = cva('', {
  variants: {
    // With a ratio it fills its container, so pictures of any size line up in a Grid
    ratio: {
      '1/1': 'aspect-square w-full',
      '4/3': 'aspect-4/3 w-full',
      '3/2': 'aspect-3/2 w-full',
      '16/9': 'aspect-16/9 w-full',
    },
    fit: { cover: 'object-cover', contain: 'object-contain' },
  },
  defaultVariants: { fit: 'cover' },
});

export type ImageVariants = VariantProps<typeof imageVariants>;
export type ImageRatio = NonNullable<ImageVariants['ratio']>;
export type ImageFit = NonNullable<ImageVariants['fit']>;

export type ImageProps = Omit<React.ComponentProps<'img'>, 'alt'> &
  ImageVariants &
  BaseProps & {
    /** What the picture shows. Pass an empty string if it's only decoration */
    alt: string;
  };

export const Image = ({ alt, ratio, fit, className, testId, trackingId, ...rest }: ImageProps) => (
  <img
    alt={alt}
    className={cn(imageVariants({ ratio, fit }), className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
