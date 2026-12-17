// src/base/box/Box.tsx: a plain block with padding
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const boxVariants = cva('', {
  variants: {
    padding: { none: 'p-0', sm: 'p-2', md: 'p-4', lg: 'p-6', xl: 'p-10', '2xl': 'p-20' },
  },
  defaultVariants: { padding: 'none' },
});

export type BoxVariants = VariantProps<typeof boxVariants>;
export type BoxPadding = NonNullable<BoxVariants['padding']>;

export type BoxProps = React.ComponentProps<'div'> & BoxVariants & BaseProps;

export const Box = ({ padding, className, testId, trackingId, ...rest }: BoxProps) => (
  <div className={cn(boxVariants({ padding }), className)} {...dataIds({ testId, trackingId })} {...rest} />
);
