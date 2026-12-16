'use client';
// src/compositions/form-checkbox/FormCheckbox.tsx: a Checkbox with a label beside it, a hint and an error
import { Checkbox, type CheckboxProps, type CheckboxSize } from '../../base/checkbox';
import { Label } from '../../base/label';
import { Stack } from '../../base/stack';
import { cn } from '../../core';
import { useField, type FieldMessageProps } from '../form-field/useField';

// Centers each size on the label's first line
const offsets: Record<CheckboxSize, string> = { sm: 'mt-1', md: 'mt-0.5', lg: 'mt-0' };

export type FormCheckboxProps = CheckboxProps & FieldMessageProps & {
  /** Any content, such as text with a link to the terms */
  label: React.ReactNode;
};

export const FormCheckbox = ({
  label, hint, error, id, testId, required, size, className, 'aria-describedby': describedBy, ...rest
}: FormCheckboxProps) => {
  const field = useField({ id, hint, error, testId, 'aria-describedby': describedBy });
  return (
    <Stack direction="row" gap="sm" align="start" testId={testId}>
      <Checkbox
        {...field.control}
        required={required}
        size={size}
        aria-invalid={error ? true : undefined}
        className={cn(offsets[size ?? 'md'], className)}
        {...rest}
      />
      <Stack gap="xs">
        <Label {...field.label} required={required}>{label}</Label>
        {field.messages}
      </Stack>
    </Stack>
  );
};
