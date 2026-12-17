// src/base/grid/Grid.tsx: lays its children out in equal columns
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const gridVariants = cva('grid', {
  variants: {
    columns: {
      1: 'grid-cols-1',
      2: 'grid-cols-2',
      3: 'grid-cols-3',
      4: 'grid-cols-4',
      5: 'grid-cols-5',
      6: 'grid-cols-6',
      12: 'grid-cols-12',
    },
    minChildWidth: {
      '3xs': 'grid-fit-3xs', // 256px
      '2xs': 'grid-fit-2xs', // 288px
      xs: 'grid-fit-xs', // 320px
      sm: 'grid-fit-sm', // 384px
      md: 'grid-fit-md', // 448px
      lg: 'grid-fit-lg', // 512px
    },
    // Same scale as Stack
    gap: { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-10', '2xl': 'gap-20' },
  },
  defaultVariants: { gap: 'md' },
});

export type GridVariants = VariantProps<typeof gridVariants>;
export type GridColumns = NonNullable<GridVariants['columns']>;
export type GridMinChildWidth = NonNullable<GridVariants['minChildWidth']>;
export type GridGap = NonNullable<GridVariants['gap']>;

export type GridProps = React.ComponentProps<'div'> &
  BaseProps & { gap?: GridGap } & (
    | {
        /** The same number of columns on every screen. For more on wide ones, add `className="md:grid-cols-3"` */
        columns?: GridColumns;
        minChildWidth?: never;
      }
    | {
        columns?: never;
        /** As many columns as fit, none narrower than this unless the screen is. Goes down to one on phones */
        minChildWidth?: GridMinChildWidth;
      }
  );

export const Grid = ({
  columns, minChildWidth, gap, className, testId, trackingId, ...rest
}: GridProps) => (
  <div
    // One column rather than none, so wide content can't stretch it past the page
    className={cn(gridVariants({ columns: columns ?? (minChildWidth ? undefined : 1), minChildWidth, gap }), className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
