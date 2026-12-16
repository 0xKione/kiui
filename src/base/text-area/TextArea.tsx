'use client';
// src/base/text-area/TextArea.tsx: a text field with several lines
import { cn, dataIds, useTrackChange, type BaseProps } from '../../core';
import { inputVariants } from '../input';
import { textAreaVariants, type TextAreaState, type TextAreaVariants } from './variants';

export type TextAreaProps = React.ComponentProps<'textarea'> &
  TextAreaVariants &
  BaseProps & { state?: TextAreaState | null };

/** `rows` sets its height. `state="invalid"` also sets `aria-invalid` */
export const TextArea = ({
  size, state, resize, className, testId, trackingId, ref, ...rest
}: TextAreaProps) => {
  const trackedRef = useTrackChange(ref, trackingId);
  return (
    <textarea
      ref={trackedRef}
      className={cn(inputVariants({ size, state }), textAreaVariants({ size, resize }), className)}
      aria-invalid={state === 'invalid' || undefined}
      {...dataIds({ testId, trackingId })}
      {...rest}
    />
  );
};
