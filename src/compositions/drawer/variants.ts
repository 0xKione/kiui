// src/compositions/drawer/variants.ts: apart from Drawer.tsx, so a server component can call them too
import { cva, type VariantProps } from 'class-variance-authority';

export const drawerVariants = cva(
  [
    // Full height against one side. Browsers cap a dialog's height, and center it with margin: auto
    'm-0 h-full max-h-none w-full max-w-xs overflow-hidden rounded-none border-0 p-0 open:flex open:flex-col',
    // Slides in as it opens. It closes at once, because Dialog closes before React removes it
    'transition-transform duration-200 ease-out motion-reduce:transition-none',
  ],
  {
    variants: {
      side: {
        start: 'me-auto border-e starting:open:-translate-x-full rtl:starting:open:translate-x-full',
        end: 'ms-auto border-s starting:open:translate-x-full rtl:starting:open:-translate-x-full',
      },
    },
    defaultVariants: { side: 'start' },
  },
);

export type DrawerVariants = VariantProps<typeof drawerVariants>;
export type DrawerSide = NonNullable<DrawerVariants['side']>;

export const drawerHeaderVariants = cva('shrink-0 justify-between border-b border-border py-2 ps-4 pe-2');

// The part that scrolls. min-h-0 lets it shrink below its content, so the header and footer stay in view
export const drawerBodyVariants = cva('min-h-0 flex-1 overflow-y-auto p-4');

export const drawerFooterVariants = cva('shrink-0 justify-end border-t border-border px-4 py-3');
