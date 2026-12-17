// src/base/description-list/DescriptionList.tsx: names and their values, such as a project's details
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const descriptionListVariants = cva('flex', {
  variants: {
    direction: { column: 'flex-col', row: 'flex-row flex-wrap' },
    // Same scale as Stack
    gap: { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-10', '2xl': 'gap-20' },
  },
  defaultVariants: { direction: 'column', gap: 'md' },
});

export type DescriptionListVariants = VariantProps<typeof descriptionListVariants>;
export type DescriptionListDirection = NonNullable<DescriptionListVariants['direction']>;
export type DescriptionListGap = NonNullable<DescriptionListVariants['gap']>;

export type DescriptionListProps = React.ComponentProps<'dl'> & DescriptionListVariants & BaseProps;

/** Wrap each term and its details in a Stack, which keeps the pair together */
export const DescriptionList = ({
  direction, gap, className, testId, trackingId, ...rest
}: DescriptionListProps) => (
  <dl
    className={cn(descriptionListVariants({ direction, gap }), className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

export type DescriptionTermProps = React.ComponentProps<'dt'> & BaseProps;

export const DescriptionTerm = ({ className, testId, trackingId, ...rest }: DescriptionTermProps) => (
  <dt className={cn('text-sm text-secondary', className)} {...dataIds({ testId, trackingId })} {...rest} />
);

export type DescriptionDetailsProps = React.ComponentProps<'dd'> & BaseProps;

export const DescriptionDetails = ({ className, testId, trackingId, ...rest }: DescriptionDetailsProps) => (
  <dd className={cn('text-base', className)} {...dataIds({ testId, trackingId })} {...rest} />
);
