'use client';
// src/compositions/form-checkbox/FormCheckbox.tsx: a Checkbox with its label, a hint and an error
import { Checkbox, type CheckboxProps, type CheckboxSize } from '../../base/checkbox';
import { Stack } from '../../base/stack';
import { useField, type FieldMessageProps } from '../form-field/useField';

// Lines the hint and error up under the label's text: the box's width plus the gap beside it
const indents: Record<CheckboxSize, string> = { sm: 'ps-6', md: 'ps-7', lg: 'ps-8' };

export type FormCheckboxProps = Omit<CheckboxProps, 'label'> & FieldMessageProps & {
  /** Any content, such as text with a link to the terms */
  label: React.ReactNode;
};

/** The label's test ID is `<testId>__input__label`, because it belongs to the Checkbox */
export const FormCheckbox = ({
  label, hint, error, id, testId, size, 'aria-describedby': describedBy, ...rest
}: FormCheckboxProps) => {
  const field = useField({ id, hint, error, testId, 'aria-describedby': describedBy });
  return (
    <Stack gap="xs" testId={testId}>
      <Checkbox
        {...field.control}
        label={label}
        size={size}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
      {(hint || error) && <Stack gap="xs" className={indents[size ?? 'md']}>{field.messages}</Stack>}
    </Stack>
  );
};
