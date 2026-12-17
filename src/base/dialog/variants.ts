// src/base/dialog/variants.ts: apart from Dialog.tsx, so a server component can call them too
import { cva, type VariantProps } from 'class-variance-authority';

export const dialogVariants = cva(
  // No display class, because one would show a closed dialog. The browser limits its height to the screen's
  'm-auto w-full overflow-y-auto rounded-md border border-border bg-surface-raised p-6 text-primary scroll-lock backdrop:bg-overlay',
  {
    variants: {
      size: { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }, // 384, 512 and 672px
    },
    defaultVariants: { size: 'md' },
  },
);

export type DialogVariants = VariantProps<typeof dialogVariants>;
export type DialogSize = NonNullable<DialogVariants['size']>;
