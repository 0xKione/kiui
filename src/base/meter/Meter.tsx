// src/base/meter/Meter.tsx: a bar that shows how much of something there is, such as a skill level.
// A div, because browsers style the native <meter> too differently, and it can't show steps
import { cva, type VariantProps } from 'class-variance-authority';
import { useId } from 'react';
import { childId, cn, dataIds, type AccessibleName, type BaseProps } from '../../core';
import { Box } from '../box';
import { Stack } from '../stack';

export const meterVariants = cva(
  // The fill uses text-tone, not bg-tone, because it needs 3:1 on the track in every theme
  'meter-bar w-full rounded-full bg-muted text-tone',
  {
    variants: {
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
      size: { sm: 'h-1', md: 'h-2', lg: 'h-3' },
    },
    defaultVariants: { color: 'brand-primary', size: 'md' },
  },
);

export type MeterVariants = VariantProps<typeof meterVariants>;
export type MeterColor = NonNullable<MeterVariants['color']>;
export type MeterSize = NonNullable<MeterVariants['size']>;

/** A name for screen readers: a label shown above the bar, or your own `aria-label` or `aria-labelledby` */
type MeterName =
  | (AccessibleName & { label?: never })
  | {
      /**
       * Any content, shown above the bar, which it names. With one, a Stack holds the two, and className, ref,
       * testId and trackingId stay on the bar. The label's test ID is `<testId>__label`
       */
      label: React.ReactNode;
      'aria-label'?: string;
      'aria-labelledby'?: string;
    };

// The HTML color attribute is obsolete, and KiUI's color prop replaces it
export type MeterProps = Omit<React.ComponentProps<'div'>, 'color' | 'children' | keyof AccessibleName> &
  MeterName &
  MeterVariants &
  BaseProps & {
    /** Kept between 0 and `max` */
    value: number;
    /** 1 by default, like HTML's own meter */
    max?: number;
    /** Splits the bar into this many equal parts */
    steps?: number;
  };

/**
 * For an amount that's known. It isn't for the progress of a task. Without a label it renders one element,
 * and still works in a server component, which React lets use useId
 */
export const Meter = ({
  label, value, max = 1, steps, color, size, className, style, testId, trackingId, ...rest
}: MeterProps) => {
  const autoId = useId();
  const labelId = rest.id ? `${rest.id}-label` : autoId;
  const hasLabel = label !== undefined && label !== null && label !== false && label !== '';
  const now = Math.min(Math.max(value, 0), max);
  const vars = { '--meter-value': `${max > 0 ? (now / max) * 100 : 0}%`, '--meter-steps': steps };
  const bar = (
    <div
      role="meter"
      aria-valuenow={now}
      aria-valuemin={0}
      aria-valuemax={max}
      // A caller's aria-labelledby replaces this in rest. A caller's aria-label needs it left out, because it would lose
      aria-labelledby={hasLabel && !rest['aria-label'] ? labelId : undefined}
      className={cn(meterVariants({ color, size }), steps && 'meter-steps', className)}
      style={{ ...vars, ...style } as React.CSSProperties}
      {...dataIds({ testId, trackingId })}
      {...rest}
    />
  );
  if (!hasLabel) return bar;
  // A Box, because a <label> can't name a div, and a Text paragraph can't hold block content
  return (
    <Stack gap="xs">
      <Box id={labelId} className="font-medium" testId={childId(testId, 'label')}>{label}</Box>
      {bar}
    </Stack>
  );
};
