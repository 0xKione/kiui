'use client';
// src/base/dialog/Dialog.tsx: a modal window. The browser keeps focus inside it and closes it on Escape
import { useCallback, useLayoutEffect, useRef } from 'react';
import { cn, dataIds, setRef, type AccessibleName, type BaseProps } from '../../core';
import { dialogVariants, type DialogVariants } from './variants';

type CloseHandler = React.ReactEventHandler<HTMLDialogElement>;

/** What a press can land on that also takes focus */
const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

// Safari doesn't focus a button when it's clicked, so it has nothing to return focus to when a Dialog that the
// button opened closes. The last control pressed outside an open Dialog stands in for it
let lastPressed: HTMLElement | null = null;
let isTrackingPresses = false;

const trackPresses = () => {
  if (isTrackingPresses) {
    return;
  }
  isTrackingPresses = true;
  document.addEventListener(
    'pointerdown',
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('dialog[open]')) {
        return;
      }
      lastPressed = target?.closest<HTMLElement>(FOCUSABLE) ?? null;
    },
    true,
  );
};

/**
 * Whatever has focus, or the control just pressed when that's inside it. Safari's click focuses the nearest parent
 * that can take focus, such as `<main tabindex="-1">`, or nothing, which leaves it on the body
 */
const currentOpener = () => {
  const active = document.activeElement;
  if (lastPressed && active?.contains(lastPressed)) {
    return lastPressed;
  }
  return active instanceof HTMLElement && active !== document.body ? active : lastPressed;
};

/** Focuses the opener when the browser left focus in the closed dialog, or nowhere */
const returnFocus = (dialog: HTMLDialogElement, opener: HTMLElement | null) => {
  const active = document.activeElement;
  const isLost = !active || active === document.body || dialog.contains(active);
  if (isLost && opener?.isConnected) {
    opener.focus();
  }
};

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
  if (event.target !== event.currentTarget) {
    return false;
  }
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
};

/** Close one Dialog before opening another: nesting them isn't supported */
export const Dialog = ({
  open, onClose, closeOnBackdropClick = true, size, className, ref, onPointerDown, onClick, testId, trackingId, ...rest
}: DialogProps) => {
  const el = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const opener = useRef<HTMLElement | null>(null);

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
    trackPresses();
    const dialog = el.current;
    return () => {
      if (!dialog?.open) {
        return;
      }
      dialog.close();
      returnFocus(dialog, opener.current ?? lastPressed);
    };
  }, []);

  useLayoutEffect(() => {
    const dialog = el.current;
    if (!open || !dialog) {
      return;
    }
    if (!dialog.open) {
      opener.current = currentOpener();
      // The browser returns focus to whatever has it now
      if (opener.current !== document.activeElement) {
        opener.current?.focus({ preventScroll: true });
      }
      dialog.showModal();
    }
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
        if (event.currentTarget.open) {
          return;
        }
        // A ref opens it without React, so the control just pressed is the best guess at what did
        returnFocus(event.currentTarget, opener.current ?? lastPressed);
        opener.current = null;
        onClose?.(event);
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
        if (closeOnBackdropClick && isBackdropClick) {
          event.currentTarget.close();
        }
      }}
    />
  );
};
