// src/base/stack/Stack.tsx: lays its children out in a column or a row
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const stackVariants = cva('flex', {
  variants: {
    direction: { column: 'flex-col', row: 'flex-row' },
    wrap: { true: 'flex-wrap', false: '' },
    gap: { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-10', '2xl': 'gap-20' },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
      baseline: 'items-baseline',
    },
    padding: { none: 'p-0', sm: 'p-2', md: 'p-4', lg: 'p-6', xl: 'p-10', '2xl': 'p-20' }, // same scale as Box
  },
  defaultVariants: { direction: 'column', gap: 'md', align: 'stretch', padding: 'none' },
});

export type StackVariants = VariantProps<typeof stackVariants>;
export type StackDirection = NonNullable<StackVariants['direction']>;
export type StackGap = NonNullable<StackVariants['gap']>;
export type StackAlign = NonNullable<StackVariants['align']>;
export type StackPadding = NonNullable<StackVariants['padding']>;

export type StackProps = React.ComponentProps<'div'> & StackVariants & BaseProps;

export const Stack = ({
  direction, wrap, gap, align, padding, className, testId, trackingId, ...rest
}: StackProps) => (
  <div
    className={cn(stackVariants({ direction, wrap, gap, align, padding }), className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
