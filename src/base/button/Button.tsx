// src/base/button/Button.tsx: variants, types and component in one file
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        // Intent variants darken on hover (the -hover tokens in theme.css), so text keeps 4.5:1.
        // Hover is enabled:hover, so a disabled button keeps its color
        primary: 'bg-primary text-primary-foreground enabled:hover:bg-primary-hover',
        secondary: 'bg-secondary text-secondary-foreground enabled:hover:bg-secondary/80',
        ghost: 'enabled:hover:bg-muted',
        danger: 'bg-danger text-danger-foreground enabled:hover:bg-danger-hover',
        confirm: 'bg-confirm text-confirm-foreground enabled:hover:bg-confirm-hover',
        warning: 'bg-warning text-warning-foreground enabled:hover:bg-warning-hover',
        info: 'bg-info text-info-foreground enabled:hover:bg-info-hover',
        unstyled: '',
      },
      size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4', lg: 'h-12 px-6 text-lg' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

// One named type per variant key, so consumers never index into props
export type ButtonVariants = VariantProps<typeof buttonVariants>;
export type ButtonVariant = NonNullable<ButtonVariants['variant']>; // 'primary' | 'secondary' | 'ghost' | 'danger' | 'confirm' | 'warning' | 'info' | 'unstyled'
export type ButtonSize = NonNullable<ButtonVariants['size']>;       // 'sm' | 'md' | 'lg'

export type ButtonProps = React.ComponentProps<'button'> & ButtonVariants & BaseProps;

export function Button({
  variant, size, className, testId, trackingId, type = 'button', ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...dataIds({ testId, trackingId })}
      {...rest}
    />
  );
}
