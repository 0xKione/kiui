'use client';
// src/base/checkbox/Checkbox.tsx: the browser's own checkbox, in the brand color, with an optional label beside it
import { useId } from 'react';
import { announce, childId, cn, dataIds, type BaseProps } from '../../core';
import { Label } from '../label';
import { Stack } from '../stack';
import { checkboxOffsetVariants, checkboxVariants, type CheckboxVariants } from './variants';

// HTML's size attribute does nothing on a checkbox, and KiUI's size prop replaces it
export type CheckboxProps = Omit<React.ComponentProps<'input'>, 'type' | 'size'> &
  CheckboxVariants &
  BaseProps & {
    /**
     * Any content, such as text with a link to the terms, beside the box. With one, a Stack holds the two,
     * and className, ref, testId and trackingId stay on the box. The label's test ID is `<testId>__label`
     */
    label?: React.ReactNode;
  };

/** Without a label it renders one element. Name it with `aria-label` then */
export const Checkbox = ({
  label, id, size, required, className, testId, trackingId, onChange, ...rest
}: CheckboxProps) => {
  const autoId = useId();
  const hasLabel = label !== undefined && label !== null && label !== false && label !== '';
  const inputId = hasLabel ? (id ?? autoId) : id;
  const box = (
    <input
      type="checkbox"
      id={inputId}
      required={required}
      className={cn(checkboxVariants({ size }), hasLabel && checkboxOffsetVariants({ size }), className)}
      {...dataIds({ testId, trackingId })}
      {...rest}
      // React's onChange fires with the native change for this control
      onChange={(event) => {
        onChange?.(event);
        if (trackingId) announce(event.currentTarget, 'change');
      }}
    />
  );
  if (!hasLabel) return box;
  return (
    <Stack direction="row" gap="sm" align="start">
      {box}
      {/* The marker only. Screen readers announce required from the box */}
      <Label htmlFor={inputId} required={required} testId={childId(testId, 'label')}>{label}</Label>
    </Stack>
  );
};
