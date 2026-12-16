'use client';
// src/compositions/form-select/FormSelect.tsx: a Select with a label, a hint and an error
import { Select, type SelectProps } from '../../base/select';
import { FormField, type FieldProps } from '../form-field';

export type FormSelectProps = Omit<SelectProps, 'state'> & FieldProps;

export const FormSelect = ({
  label, hint, error, id, testId, required, 'aria-describedby': describedBy, ...rest
}: FormSelectProps) => (
  <FormField
    label={label}
    hint={hint}
    error={error}
    id={id}
    testId={testId}
    required={required}
    aria-describedby={describedBy}
  >
    {(control) => <Select {...control} {...rest} />}
  </FormField>
);
