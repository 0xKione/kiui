// src/base/checkbox/variants.ts: apart from Checkbox.tsx, so a server component can call them too
import { cva, type VariantProps } from 'class-variance-authority';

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

// With a label: moves each size down to center it on the label's first line
export const checkboxOffsetVariants = cva('', {
  variants: {
    size: { sm: 'mt-1', md: 'mt-0.5', lg: 'mt-0' },
  },
  defaultVariants: { size: 'md' },
});
