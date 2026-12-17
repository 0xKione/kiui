// src/compositions/modal-dialog/variants.ts: apart from ModalDialog.tsx, so a server component can call them too
import { cva } from 'class-variance-authority';

// A column only while open, because a display class would show a closed dialog. The parts bring their own padding
export const modalDialogVariants = cva('overflow-hidden p-0 open:flex open:flex-col');

export const modalDialogHeaderVariants = cva('shrink-0 justify-between border-b border-border py-3 ps-6 pe-4');

// The part that scrolls. min-h-0 lets it shrink below its content, so the header and footer stay in view
export const modalDialogBodyVariants = cva('min-h-0 flex-1 overflow-y-auto p-6');

export const modalDialogFooterVariants = cva('shrink-0 justify-end border-t border-border px-6 py-4');
