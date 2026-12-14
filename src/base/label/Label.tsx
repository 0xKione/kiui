// src/base/label/Label.tsx: names a form control through htmlFor
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';

export const labelVariants = cva('font-medium', {
  variants: {
    size: { sm: 'text-sm', md: 'text-base' },
    required: { true: 'required-marker', false: '' },
  },
  defaultVariants: { size: 'md', required: false },
});

export type LabelVariants = VariantProps<typeof labelVariants>;
export type LabelSize = NonNullable<LabelVariants['size']>;
export type LabelRequired = NonNullable<LabelVariants['required']>;

export type LabelProps = React.ComponentProps<'label'> &
  Omit<LabelVariants, 'required'> &
  BaseProps & {
    /** Shows the marker only. Set `required` on the input too: that's what screen readers announce */
    required?: LabelRequired;
  };

export function Label({ size, required, className, testId, trackingId, ...rest }: LabelProps) {
  return (
    <label
      className={cn(labelVariants({ size, required }), className)}
      {...dataIds({ testId, trackingId })}
      {...rest}
    />
  );
}
