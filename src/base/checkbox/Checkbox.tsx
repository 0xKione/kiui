// src/base/checkbox/Checkbox.tsx: the browser's own checkbox, in the brand color
import { cva, type VariantProps } from 'class-variance-authority';
import { announce, cn, dataIds, type BaseProps } from '../../core';

export const checkboxVariants = cva(
  'shrink-0 accent-brand-primary outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      size: { sm: 'size-4', md: 'size-5', lg: 'size-6' },
    },
    defaultVariants: { size: 'md' },
  },
);

export type CheckboxVariants = VariantProps<typeof checkboxVariants>;
export type CheckboxSize = NonNullable<CheckboxVariants['size']>;

// HTML's size attribute does nothing on a checkbox, and KiUI's size prop replaces it
export type CheckboxProps = Omit<React.ComponentProps<'input'>, 'type' | 'size'> & CheckboxVariants & BaseProps;

export const Checkbox = ({ size, className, testId, trackingId, onChange, ...rest }: CheckboxProps) => (
  <input
    type="checkbox"
    className={cn(checkboxVariants({ size }), className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
    // React's onChange fires with the native change for this control
    onChange={(event) => {
      onChange?.(event);
      if (trackingId) announce(event.currentTarget, 'change');
    }}
  />
);
