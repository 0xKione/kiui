// src/base/link/variants.ts: apart from Link.tsx, so a server component can call them too
import { cva } from 'class-variance-authority';

export const linkVariants = cva(
  'underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:pointer-events-none aria-disabled:opacity-50',
  {
    variants: {
      variant: {
        // Hover changes the underline, not the color, so contrast stays the same in every theme
        inline: 'text-link underline hover:decoration-2',
        standalone: 'text-link font-medium hover:underline',
        // Goes with tagVariants, which have no hover, focus or disabled look. Hover only makes the border solid,
        // because a stronger fill lowers the text's contrast. A Tag is 22 to 38px tall, and a link needs 44px for touch
        pill: 'min-h-11 transition-colors hover:border-tone',
      },
    },
    defaultVariants: { variant: 'inline' },
  },
);
