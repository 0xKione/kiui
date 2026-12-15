// src/compositions/form-field/useField.tsx: shared by FormField and FormCheckbox, and not exported from the package
import { useId } from 'react';
import { Text } from '../../base/text';
import { childId } from '../../core';

export type FieldMessageProps = {
  hint?: string;
  /** Shown under the control, which is then marked invalid */
  error?: string;
};

type FieldOptions = FieldMessageProps & { id?: string; testId?: string; 'aria-describedby'?: string };

/** The IDs that tie a control to its label, hint and error */
export const useField = ({ id, hint, error, testId, 'aria-describedby': describedBy }: FieldOptions) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  return {
    label: { htmlFor: inputId, testId: childId(testId, 'label') },
    control: {
      id: inputId,
      testId: childId(testId, 'input'),
      // A caller's own description comes first, instead of replacing the hint and error
      'aria-describedby': [describedBy, hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined,
    },
    messages: (
      <>
        {hint && (
          <Text id={hintId} size="caption" color="secondary" testId={childId(testId, 'hint')}>
            {hint}
          </Text>
        )}
        {error && (
          <Text id={errorId} size="caption" color="danger" role="alert" testId={childId(testId, 'error')}>
            {error}
          </Text>
        )}
      </>
    ),
  };
};
