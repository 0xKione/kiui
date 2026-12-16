// src/base/button/variants.ts: apart from Button.tsx, so a server component can call them too
import { cva, type VariantProps } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
  {
    variants: {
      // The shape, drawn in whatever color is set below.
      // Hover is a plain hover:, so a caller's own hover: class replaces it and links get it too.
      // Disabled buttons ignore the pointer, so they never hover
      variant: {
        solid: 'bg-tone text-tone-foreground hover:bg-tone-hover',
        // Only a 5% tint on hover: a stronger one drops the text's contrast too far below 4.5:1
        outline: 'border border-tone text-tone-text hover:bg-tone/5',
        ghost: 'text-tone-text hover:text-tone-text-hover',
        unstyled: '', // never uses the color
      },
      // Each tone-* utility in theme.css sets the variables behind bg-tone and text-tone-text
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
      size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4', lg: 'h-12 px-6 text-lg' },
    },
    // With no size, solid and outline are md. ghost and unstyled have no height or padding
    compoundVariants: [{ variant: ['solid', 'outline'], size: undefined, class: 'h-10 px-4' }],
    defaultVariants: { variant: 'solid', color: 'brand-primary' },
  },
);

// One named type per variant key, so consumers never index into props
export type ButtonVariants = VariantProps<typeof buttonVariants>;
export type ButtonVariant = NonNullable<ButtonVariants['variant']>; // 'solid' | 'outline' | 'ghost' | 'unstyled'
export type ButtonColor = NonNullable<ButtonVariants['color']>;     // 'brand-primary' | 'brand-secondary' | 'brand-tertiary' | 'brand-accent' | 'primary' | 'secondary' | 'tertiary' | 'confirm' | 'warning' | 'danger'
export type ButtonSize = NonNullable<ButtonVariants['size']>;       // 'sm' | 'md' | 'lg'
