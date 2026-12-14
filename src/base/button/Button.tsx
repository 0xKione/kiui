// src/base/button/Button.tsx: variants, types and component in one file
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
  {
    variants: {
      // The shape. Each one's colors are in compoundVariants
      variant: {
        solid: '',
        outline: 'border border-current disabled:hover:bg-transparent aria-disabled:hover:bg-transparent',
        ghost: 'disabled:hover:bg-transparent aria-disabled:hover:bg-transparent',
        unstyled: '', // no colors, so color does nothing here
      },
      color: { brand: '', primary: '', secondary: '', tertiary: '', confirm: '', warning: '', danger: '' },
      size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4', lg: 'h-12 px-6 text-lg' },
    },
    // Hover is a plain hover:, so a caller's own hover: class replaces it and links get it too.
    // The disabled: and aria-disabled: resets keep a disabled button's color
    compoundVariants: [
      { variant: 'solid', color: 'brand', class: 'bg-brand text-brand-foreground hover:bg-brand-hover disabled:hover:bg-brand aria-disabled:hover:bg-brand' },
      { variant: 'solid', color: 'primary', class: 'bg-primary text-primary-foreground hover:bg-primary-hover disabled:hover:bg-primary aria-disabled:hover:bg-primary' },
      { variant: 'solid', color: 'secondary', class: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover disabled:hover:bg-secondary aria-disabled:hover:bg-secondary' },
      { variant: 'solid', color: 'tertiary', class: 'bg-tertiary text-tertiary-foreground hover:bg-tertiary-hover disabled:hover:bg-tertiary aria-disabled:hover:bg-tertiary' },
      { variant: 'solid', color: 'confirm', class: 'bg-confirm text-confirm-foreground hover:bg-confirm-hover disabled:hover:bg-confirm aria-disabled:hover:bg-confirm' },
      { variant: 'solid', color: 'warning', class: 'bg-warning text-warning-foreground hover:bg-warning-hover disabled:hover:bg-warning aria-disabled:hover:bg-warning' },
      { variant: 'solid', color: 'danger', class: 'bg-danger text-danger-foreground hover:bg-danger-hover disabled:hover:bg-danger aria-disabled:hover:bg-danger' },

      // Only a 5% tint on hover: a stronger one drops the text's contrast too far below 4.5:1
      { variant: ['outline', 'ghost'], color: 'brand', class: 'text-brand hover:bg-brand/5' },
      { variant: ['outline', 'ghost'], color: 'primary', class: 'text-primary hover:bg-primary/5' },
      { variant: ['outline', 'ghost'], color: 'secondary', class: 'text-secondary hover:bg-secondary/5' },
      { variant: ['outline', 'ghost'], color: 'tertiary', class: 'text-tertiary hover:bg-tertiary/5' },
      { variant: ['outline', 'ghost'], color: 'confirm', class: 'text-confirm hover:bg-confirm/5' },
      { variant: ['outline', 'ghost'], color: 'warning', class: 'text-warning hover:bg-warning/5' },
      { variant: ['outline', 'ghost'], color: 'danger', class: 'text-danger hover:bg-danger/5' },
    ],
    defaultVariants: { variant: 'solid', color: 'brand', size: 'md' },
  },
);

// One named type per variant key, so consumers never index into props
export type ButtonVariants = VariantProps<typeof buttonVariants>;
export type ButtonVariant = NonNullable<ButtonVariants['variant']>; // 'solid' | 'outline' | 'ghost' | 'unstyled'
export type ButtonColor = NonNullable<ButtonVariants['color']>;     // 'brand' | 'primary' | 'secondary' | 'tertiary' | 'confirm' | 'warning' | 'danger'
export type ButtonSize = NonNullable<ButtonVariants['size']>;       // 'sm' | 'md' | 'lg'

// The HTML color attribute is obsolete, and KiUI's color prop replaces it
export type ButtonProps = Omit<React.ComponentProps<'button'>, 'color'> & ButtonVariants & BaseProps;

export function Button({
  variant, color, size, className, testId, trackingId, type = 'button', ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, color, size }), className)}
      {...dataIds({ testId, trackingId })}
      {...rest}
    />
  );
}
