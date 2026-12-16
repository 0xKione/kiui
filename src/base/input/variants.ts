// src/base/input/variants.ts: apart from Input.tsx, so a server component can call them too
import { cva, type VariantProps } from 'class-variance-authority';

export const inputVariants = cva(
  'w-full rounded-md border bg-background text-primary placeholder:text-tertiary outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      // The same heights as Button, so they line up in a row
      size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-3 text-base', lg: 'h-12 px-4 text-lg' },
      state: { default: 'border-input', invalid: 'border-danger' },
    },
    defaultVariants: { size: 'md', state: 'default' },
  },
);

export type InputVariants = VariantProps<typeof inputVariants>;
export type InputSize = NonNullable<InputVariants['size']>;
export type InputState = NonNullable<InputVariants['state']>;
