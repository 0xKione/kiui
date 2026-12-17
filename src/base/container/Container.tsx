// src/base/container/Container.tsx: centers the page's content, with a maximum width and side padding
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const containerVariants = cva('mx-auto w-full px-gutter', {
  variants: {
    // 640, 768, 1024 and 1280px, padding included
    size: {
      sm: 'max-w-screen-sm',
      md: 'max-w-screen-md',
      lg: 'max-w-screen-lg',
      xl: 'max-w-screen-xl',
      full: 'max-w-none',
    },
  },
  defaultVariants: { size: 'lg' },
});

export type ContainerVariants = VariantProps<typeof containerVariants>;
export type ContainerSize = NonNullable<ContainerVariants['size']>;

export type ContainerProps = React.ComponentProps<'div'> & ContainerVariants & BaseProps;

export const Container = ({ size, className, testId, trackingId, ...rest }: ContainerProps) => (
  <div className={cn(containerVariants({ size }), className)} {...dataIds({ testId, trackingId })} {...rest} />
);
