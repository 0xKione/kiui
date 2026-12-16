'use client';
// src/base/input/Input.tsx: a single-line text field
import { cn, dataIds, useTrackChange, type BaseProps } from '../../core';
import { inputVariants, type InputVariants } from './variants';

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
