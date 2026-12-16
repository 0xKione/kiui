// src/base/text/Text.tsx: all text, headings included
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const textVariants = cva('', {
  variants: {
    size: {
      caption: 'text-sm font-normal',
      body: 'text-base font-normal',
      subtitle: 'text-lg font-medium',
      title: 'text-2xl font-semibold tracking-tight',
      headline: 'text-3xl font-semibold tracking-tight',
      display: 'text-4xl font-bold tracking-tight',
    },
    color: {
      default: '', // inherits, so text works inside colored containers
      primary: 'text-primary',
      secondary: 'text-secondary',
      tertiary: 'text-tertiary',
      // text-tone-text is the color adjusted to read as text. See tone-* in theme.css
      'brand-primary': 'tone-brand-primary text-tone-text',
      'brand-secondary': 'tone-brand-secondary text-tone-text',
      'brand-tertiary': 'tone-brand-tertiary text-tone-text',
      'brand-accent': 'tone-brand-accent text-tone-text',
      link: 'text-link',
      confirm: 'tone-confirm text-tone-text',
      warning: 'tone-warning text-tone-text',
      danger: 'tone-danger text-tone-text',
    },
    // After size, so cn() lets an explicit weight replace the size's own
    weight: { normal: 'font-normal', medium: 'font-medium', semibold: 'font-semibold', bold: 'font-bold' },
  },
  defaultVariants: { size: 'body', color: 'default' },
});

export type TextVariants = VariantProps<typeof textVariants>;
export type TextSize = NonNullable<TextVariants['size']>;
export type TextColor = NonNullable<TextVariants['color']>;
export type TextWeight = NonNullable<TextVariants['weight']>;
export type TextLevel = 1 | 2 | 3 | 4 | 5 | 6;

// How each heading level looks unless size or weight is passed.
// 4 to 6 are semibold, so they stand out from body text and 4 never looks lighter than 5
const levelDefaults: Record<TextLevel, { size: TextSize; weight?: TextWeight }> = {
  1: { size: 'display' },
  2: { size: 'headline' },
  3: { size: 'title' },
  4: { size: 'subtitle', weight: 'semibold' },
  5: { size: 'body', weight: 'semibold' },
  6: { size: 'caption', weight: 'semibold' },
};

// The HTML color attribute is obsolete, and KiUI's color prop replaces it
export type TextProps = Omit<React.ComponentProps<'p'>, 'ref' | 'color'> &
  TextVariants &
  BaseProps & {
    /** The rendered element: a paragraph, a heading, or the `asChild` child */
    ref?: React.Ref<HTMLElement>;
  } & (
    | {
        /** Renders `h1`–`h6`, and sets the default `size` and `weight` for that heading */
        level?: TextLevel;
        asChild?: false;
      }
    | { asChild: true; level?: never } // the child is the element
  );

export const Text = ({
  asChild, level, size, color, weight, className, testId, trackingId, ...rest
}: TextProps) => {
  // ElementType, because one ref type can't match p, h1–h6 and Slot at once
  const Comp = (asChild ? Slot : level ? `h${level}` : 'p') as React.ElementType;
  const defaults = level ? levelDefaults[level] : undefined;
  const look = textVariants({ size: size ?? defaults?.size, color, weight: weight ?? defaults?.weight });
  return <Comp className={cn(look, className)} {...dataIds({ testId, trackingId })} {...rest} />;
};
