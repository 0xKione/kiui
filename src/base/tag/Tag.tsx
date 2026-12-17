// src/base/tag/Tag.tsx: a small label, such as a category or a status
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const tagVariants = cva(
  // Only a 5% fill: a stronger one drops the text's contrast too far below 4.5:1
  'inline-flex items-center gap-1 rounded-full border border-tone/30 bg-tone/5 font-mono text-xs font-medium text-tone',
  {
    variants: {
      // The same tone-* utilities as Button. The border, fill and text all follow the one color
      color: {
        'brand-primary': 'tone-brand-primary',
        'brand-secondary': 'tone-brand-secondary',
        'brand-tertiary': 'tone-brand-tertiary',
        'brand-accent': 'tone-brand-accent',
        primary: 'tone-primary',
        secondary: 'tone-secondary',
        tertiary: 'tone-tertiary',
        confirm: 'tone-confirm',
        warning: 'tone-warning',
        danger: 'tone-danger',
      },
      size: { sm: 'px-2 py-0.5', md: 'px-3 py-1.5', lg: 'px-4 py-2 text-sm' },
    },
    defaultVariants: { color: 'brand-primary', size: 'md' },
  },
);

export type TagVariants = VariantProps<typeof tagVariants>;
export type TagColor = NonNullable<TagVariants['color']>;
export type TagSize = NonNullable<TagVariants['size']>;

// The HTML color attribute is obsolete, and KiUI's color prop replaces it
export type TagProps = Omit<React.ComponentProps<'span'>, 'color'> & TagVariants & BaseProps;

/** Display only. For something to click, use Button or Link */
export const Tag = ({ color, size, className, testId, trackingId, ...rest }: TagProps) => (
  <span className={cn(tagVariants({ color, size }), className)} {...dataIds({ testId, trackingId })} {...rest} />
);
