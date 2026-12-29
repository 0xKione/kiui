'use client';
// src/base/form/Form.tsx: a native form that keeps its values after a server action
import { useRef } from 'react';
import { announce, dataIds, type BaseProps } from '../../core';

export type FormProps = React.ComponentProps<'form'> & BaseProps & {
  /**
   * Clears the fields once a server action finishes. They're kept by default, so an error is quick to fix.
   * Pass a result, such as `state.saved`, to clear only on success
   */
  clearOnSubmit?: boolean;
};

export const Form = ({
  clearOnSubmit = false, onSubmit, onReset, testId, trackingId, ...rest
}: FormProps) => {
  // The last submit, kept until the next reset. React cancels it when it runs an action,
  // so a submit without one never holds back a reset button
  const submitEvent = useRef<Event | null>(null);
  return (
    <form
      {...dataIds({ testId, trackingId })}
      {...rest}
      onSubmit={(event) => {
        onSubmit?.(event);
        submitEvent.current = event.defaultPrevented ? null : event.nativeEvent;
        // Reported even when the caller prevents the default, as React Hook Form always does
        if (trackingId) {
          announce(event.currentTarget, 'submit');
        }
      }}
      onReset={(event) => {
        // React clears the form by calling reset(), which can be cancelled like a reset button's
        if (submitEvent.current?.defaultPrevented && !clearOnSubmit) {
          event.preventDefault();
        }
        submitEvent.current = null;
        if (!event.defaultPrevented) {
          onReset?.(event);
        }
      }}
    />
  );
};
