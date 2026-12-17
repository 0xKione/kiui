// src/base/list/List.tsx: a list, with bullets, numbers or nothing, and ListItem for each item
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const listVariants = cva('flex flex-col', {
  variants: {
    variant: {
      bullet: 'list-disc ps-6',
      number: 'list-decimal ps-6',
      plain: 'list-none',
    },
    // Same scale as Stack
    gap: { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-10', '2xl': 'gap-20' },
  },
  defaultVariants: { variant: 'bullet', gap: 'xs' },
});

export type ListVariants = VariantProps<typeof listVariants>;
export type ListVariant = NonNullable<ListVariants['variant']>;
export type ListGap = NonNullable<ListVariants['gap']>;

// ol's props, which hold ul's, so start and reversed work with number
export type ListProps = Omit<React.ComponentProps<'ol'>, 'ref'> &
  ListVariants &
  BaseProps & {
    /** A `ul`, or an `ol` for `number` */
    ref?: React.Ref<HTMLUListElement | HTMLOListElement>;
  };

export const List = ({ variant, gap, className, testId, trackingId, ...rest }: ListProps) => {
  // ElementType, because one ref type can't match ul and ol at once
  const Comp = (variant === 'number' ? 'ol' : 'ul') as React.ElementType;
  return (
    <Comp
      // Safari stops announcing a list that has no markers, unless it says it's one
      role={variant === 'plain' ? 'list' : undefined}
      className={cn(listVariants({ variant, gap }), className)}
      {...dataIds({ testId, trackingId })}
      {...rest}
    />
  );
};

export type ListItemProps = React.ComponentProps<'li'> & BaseProps;

export const ListItem = ({ testId, trackingId, ...rest }: ListItemProps) => (
  <li {...dataIds({ testId, trackingId })} {...rest} />
);
