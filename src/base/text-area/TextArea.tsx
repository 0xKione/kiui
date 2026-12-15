// src/base/text-area/TextArea.tsx: a text field with several lines
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, useTrackChange, type BaseProps } from '../../core';
import { inputVariants, type InputSize, type InputState } from '../input';

// The look comes from inputVariants. The native rows attribute sets the height, so Input's is dropped
export const textAreaVariants = cva('h-auto', {
  variants: {
    size: { sm: 'py-1.5', md: 'py-2', lg: 'py-2.5' },
    resize: { none: 'resize-none', vertical: 'resize-y', both: 'resize' },
  },
  defaultVariants: { size: 'md', resize: 'vertical' },
});

export type TextAreaVariants = VariantProps<typeof textAreaVariants>;
export type TextAreaSize = InputSize;
export type TextAreaState = InputState;
export type TextAreaResize = NonNullable<TextAreaVariants['resize']>;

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
