// src/base/input/Input.tsx: a single-line text field
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, useTrackChange, type BaseProps } from '../../core';

export const inputVariants = cva(
  'w-full rounded-md border bg-background text-primary placeholder:text-tertiary outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      // The same heights as Button, so they line up in a row
      size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-3 text-base', lg: 'h-12 px-4 text-lg' },
      state: { default: 'border-input', invalid: 'border-danger' },
    },
    defaultVariants: { size: 'md', state: 'default' },
  },
);

export type InputVariants = VariantProps<typeof inputVariants>;
export type InputSize = NonNullable<InputVariants['size']>;
export type InputState = NonNullable<InputVariants['state']>;

// HTML's size attribute is a width in characters, and KiUI's size prop replaces it
export type InputProps = Omit<React.ComponentProps<'input'>, 'size'> & InputVariants & BaseProps;

/** `state="invalid"` also sets `aria-invalid`, so screen readers announce it */
export const Input = ({ size, state, className, testId, trackingId, ref, ...rest }: InputProps) => {
  const trackedRef = useTrackChange(ref, trackingId);
  return (
    <input
      ref={trackedRef}
      className={cn(inputVariants({ size, state }), className)}
      aria-invalid={state === 'invalid' || undefined}
      {...dataIds({ testId, trackingId })}
      {...rest}
    />
  );
};
