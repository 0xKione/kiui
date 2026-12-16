// src/base/text-area/variants.ts: apart from TextArea.tsx, so a server component can call them too
import { cva, type VariantProps } from 'class-variance-authority';
import type { InputSize, InputState } from '../input';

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
