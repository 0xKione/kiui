// src/compositions/menu/variants.ts: apart from Menu.tsx, so a server component can call them too
import { cva } from 'class-variance-authority';

export const menuVariants = cva(
  // No display class, because one would show a closed menu. An item is 44px tall, so max-h-96 shows 8 items
  // and part of a 9th, which tells people it scrolls. anchor-below, in theme.css, places it under its trigger
  'anchor-below max-h-96 max-w-xs overflow-y-auto rounded-md border border-border bg-surface-raised p-1 text-primary',
);

export const menuItemVariants = cva(
  // One line, so every item is the same height. An icon makes the item a row. Without one it stays a block, because
  // text directly in a flex box is cut off with no "…". A press with the mouse focuses an item without :focus-visible,
  // so the highlight uses :focus, and keyboard focus adds the ring. High contrast mode drops the background,
  // so there the highlight is an outline
  [
    'block min-h-11 w-full truncate rounded-sm px-3 py-2.5 text-start font-normal',
    'has-[>svg]:flex has-[>svg]:items-center has-[>svg]:justify-start has-[>svg]:gap-3',
    'hover:bg-muted focus:bg-muted focus:text-tone-hover focus-visible:-outline-offset-2',
    'forced-colors:focus:outline-2 forced-colors:focus:-outline-offset-2',
  ],
);
