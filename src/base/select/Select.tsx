'use client';
// src/base/select/Select.tsx: the browser's own select, with KiUI's border and arrow
import { announce, cn, dataIds, type BaseProps } from '../../core';
import { inputVariants, type InputSize, type InputState, type InputVariants } from '../input';

export type SelectSize = InputSize;
export type SelectState = InputState;

// HTML's size attribute is a number of rows, and KiUI's size prop replaces it.
// A fixed height would clip a multiple select, so use Checkboxes for that
export type SelectProps = Omit<React.ComponentProps<'select'>, 'size' | 'multiple'> & InputVariants & BaseProps;

/** `state="invalid"` also sets `aria-invalid` */
export const Select = ({ size, state, className, testId, trackingId, onChange, ...rest }: SelectProps) => (
  <select
    // pr, not pe: the arrow is on the right in right-to-left pages too
    className={cn(inputVariants({ size, state }), 'select-arrow pr-9', className)}
    aria-invalid={state === 'invalid' || undefined}
    {...dataIds({ testId, trackingId })}
    {...rest}
    // React's onChange fires with the native change for this control
    onChange={(event) => {
      onChange?.(event);
      if (trackingId) {
        announce(event.currentTarget, 'change');
      }
    }}
  />
);
