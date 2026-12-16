'use client';
// src/base/checkbox/Checkbox.tsx: the browser's own checkbox, in the brand color
import { announce, cn, dataIds, type BaseProps } from '../../core';
import { checkboxVariants, type CheckboxVariants } from './variants';

// HTML's size attribute does nothing on a checkbox, and KiUI's size prop replaces it
export type CheckboxProps = Omit<React.ComponentProps<'input'>, 'type' | 'size'> & CheckboxVariants & BaseProps;

export const Checkbox = ({ size, className, testId, trackingId, onChange, ...rest }: CheckboxProps) => (
  <input
    type="checkbox"
    className={cn(checkboxVariants({ size }), className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
    // React's onChange fires with the native change for this control
    onChange={(event) => {
      onChange?.(event);
      if (trackingId) announce(event.currentTarget, 'change');
    }}
  />
);
