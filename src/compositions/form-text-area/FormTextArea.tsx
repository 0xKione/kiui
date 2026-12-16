'use client';
// src/compositions/form-text-area/FormTextArea.tsx: a TextArea with a label, a hint and an error
import { TextArea, type TextAreaProps } from '../../base/text-area';
import { FormField, type FieldProps } from '../form-field';

export type FormTextAreaProps = Omit<TextAreaProps, 'state'> & FieldProps;

export const FormTextArea = ({
  label, hint, error, id, testId, required, 'aria-describedby': describedBy, ...rest
}: FormTextAreaProps) => (
  <FormField
    label={label}
    hint={hint}
    error={error}
    id={id}
    testId={testId}
    required={required}
    aria-describedby={describedBy}
  >
    {(control) => <TextArea {...control} {...rest} />}
  </FormField>
);
