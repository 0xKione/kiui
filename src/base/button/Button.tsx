// src/base/button/Button.tsx: variants, types and component in one file
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
  {
    variants: {
      // The shape, drawn in whatever color is set below.
      // Hover is a plain hover:, so a caller's own hover: class replaces it and links get it too.
      // The disabled: and aria-disabled: resets keep a disabled button's color
      variant: {
        solid: 'bg-tone text-tone-foreground hover:bg-tone-hover disabled:hover:bg-tone aria-disabled:hover:bg-tone',
        // Only a 5% tint on hover: a stronger one drops the text's contrast too far below 4.5:1
        outline: 'border border-current text-tone hover:bg-tone/5 disabled:hover:bg-transparent aria-disabled:hover:bg-transparent',
        ghost: 'text-tone hover:text-tone-hover disabled:hover:text-tone aria-disabled:hover:text-tone',
        unstyled: '', // never uses the color
      },
      // Each tone-* utility in theme.css sets the variables behind bg-tone and text-tone
      color: {
        brand: 'tone-brand',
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
    defaultVariants: { variant: 'solid', color: 'brand' },
  },
);

// One named type per variant key, so consumers never index into props
export type ButtonVariants = VariantProps<typeof buttonVariants>;
export type ButtonVariant = NonNullable<ButtonVariants['variant']>; // 'solid' | 'outline' | 'ghost' | 'unstyled'
export type ButtonColor = NonNullable<ButtonVariants['color']>;     // 'brand' | 'primary' | 'secondary' | 'tertiary' | 'confirm' | 'warning' | 'danger'
export type ButtonSize = NonNullable<ButtonVariants['size']>;       // 'sm' | 'md' | 'lg'

// The HTML color attribute is obsolete, and KiUI's color prop replaces it
export type ButtonProps = Omit<React.ComponentProps<'button'>, 'color'> & ButtonVariants & BaseProps;

export const Button = ({
  variant, color, size, className, testId, trackingId, type = 'button', ...rest
}: ButtonProps) => (
  <button
    type={type}
    className={cn(buttonVariants({ variant, color, size }), className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
