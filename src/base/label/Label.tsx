// src/base/label/Label.tsx: names a form control through htmlFor
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';
import { textVariants, type TextSize } from '../text';

// Size comes from textVariants, so Label and Text share one scale
export const labelVariants = cva('font-medium', {
  variants: {
    required: { true: 'required-marker', false: '' },
  },
  defaultVariants: { required: false },
});

export type LabelVariants = VariantProps<typeof labelVariants>;
export type LabelSize = TextSize;
export type LabelRequired = NonNullable<LabelVariants['required']>;

export type LabelProps = React.ComponentProps<'label'> &
  Omit<LabelVariants, 'required'> &
  BaseProps & {
    /** The same sizes as Text. Every size is medium weight */
    size?: LabelSize;
    /** Shows the marker only. Set `required` on the input too: that's what screen readers announce */
    required?: LabelRequired;
  };

export const Label = ({ size, required, className, testId, trackingId, ...rest }: LabelProps) => (
  <label
    className={cn(textVariants({ size }), labelVariants({ required }), className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
