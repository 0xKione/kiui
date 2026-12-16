'use client';
// src/compositions/form-input/FormInput.tsx: an Input with a label, a hint and an error
import { Input, type InputProps } from '../../base/input';
import { FormField, type FieldProps } from '../form-field';

export type FormInputProps = Omit<InputProps, 'state'> & FieldProps;

export const FormInput = ({
  label, hint, error, id, testId, required, 'aria-describedby': describedBy, ...rest
}: FormInputProps) => (
  <FormField
    label={label}
    hint={hint}
    error={error}
    id={id}
    testId={testId}
    required={required}
    aria-describedby={describedBy}
  >
    {(control) => <Input {...control} {...rest} />}
  </FormField>
);
