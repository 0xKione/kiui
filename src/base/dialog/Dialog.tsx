'use client';
// src/base/dialog/Dialog.tsx: a modal window. The browser keeps focus inside it and closes it on Escape
import { useCallback, useLayoutEffect, useRef } from 'react';
import { cn, dataIds, setRef, type AccessibleName, type BaseProps } from '../../core';
import { dialogVariants, type DialogVariants } from './variants';

type CloseHandler = React.ReactEventHandler<HTMLDialogElement>;

export type DialogProps = Omit<
  React.ComponentProps<'dialog'>,
  'open' | 'onClose' | 'closedby' | keyof AccessibleName
> &
  AccessibleName &
  DialogVariants &
  BaseProps & {
    /** On by default. Turn it off when a stray click would lose someone's work */
    closeOnBackdropClick?: boolean;
  } & (
    | {
        /** Opens and closes it. Not HTML's own `open`, which doesn't make it modal */
        open: boolean;
        /** Runs once it has closed, for any reason. Set `open` to false here, because Escape closes it by itself */
        onClose: CloseHandler;
      }
    // Opened by calling showModal() on its ref
    | { open?: undefined; onClose?: CloseHandler }
  );

/**
 * A popover inside, such as a Menu, closes on the same press. The browser closes it only when the button is
 * released, so this is still true when the press starts
 */
const hasOpenPopover = (dialog: HTMLDialogElement) =>
  Array.from(dialog.querySelectorAll('[popover]')).some((popover) => popover.matches(':popover-open'));

/** The backdrop belongs to the dialog element, so only the pointer's position tells them apart */
const isOnBackdrop = (event: React.MouseEvent<HTMLDialogElement>) => {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
};

/** Close one Dialog before opening another: nesting them isn't supported */
export const Dialog = ({
  open, onClose, closeOnBackdropClick = true, size, className, ref, onPointerDown, onClick, testId, trackingId, ...rest
}: DialogProps) => {
  const el = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  const fillRefs = useCallback(
    (dialog: HTMLDialogElement) => {
      el.current = dialog;
      const cleanup = setRef(ref, dialog);
      return () => {
        el.current = null;
        cleanup();
      };
    },
    [ref],
  );

  // Closing before React removes it returns focus to whatever opened it, also when a ref did
  useLayoutEffect(() => {
    const dialog = el.current;
    return () => dialog?.close();
  }, []);

  useLayoutEffect(() => {
    const dialog = el.current;
    if (!open || !dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={fillRefs}
      className={cn(dialogVariants({ size }), className)}
      {...dataIds({ testId, trackingId })}
      {...rest}
      onClose={(event) => {
        // The event comes late. StrictMode closes the dialog and opens it again before it arrives
        if (!event.currentTarget.open) onClose?.(event);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        // A press that closes a popover inside, such as a Menu, closes only that, as Escape does
        pressedBackdrop.current = isOnBackdrop(event) && !hasOpenPopover(event.currentTarget);
      }}
      onClick={(event) => {
        onClick?.(event);
        // A press that started inside is someone selecting text, and letting go outside
        const isBackdropClick = pressedBackdrop.current && isOnBackdrop(event);
        pressedBackdrop.current = false;
        if (closeOnBackdropClick && isBackdropClick) event.currentTarget.close();
      }}
    />
  );
};
