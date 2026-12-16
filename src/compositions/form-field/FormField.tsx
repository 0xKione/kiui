'use client';
// src/compositions/form-field/FormField.tsx: gives any control a label, a hint and an error
import type { InputState } from '../../base/input';
import { Label } from '../../base/label';
import { Stack } from '../../base/stack';
import { useField, type FieldMessageProps } from './useField';

/** What FormInput, FormTextArea and FormSelect take on top of their control's own props */
export type FieldProps = FieldMessageProps & { label: string };

export type FormFieldControlProps = ReturnType<typeof useField>['control'] & { required?: boolean; state: InputState };

export type FormFieldProps = FieldProps & {
  id?: string;
  testId?: string;
  required?: boolean;
  'aria-describedby'?: string;
  /** Renders the control, with the props that connect it to the label, hint and error */
  children: (control: FormFieldControlProps) => React.ReactNode;
};

export const FormField = ({ label, required, children, ...options }: FormFieldProps) => {
  const field = useField(options);
  return (
    <Stack gap="xs" testId={options.testId}>
      <Label {...field.label} required={required}>{label}</Label>
      {children({ ...field.control, required, state: options.error ? 'invalid' : 'default' })}
      {field.messages}
    </Stack>
  );
};
