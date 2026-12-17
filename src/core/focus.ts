// src/core/focus.ts: where focus goes

/**
 * A ref that has the browser focus this element when the dialog around it opens, by `open` or by a ref.
 * React leaves `autofocus` out of the page and focuses on mount instead, which is too early for a dialog that opens later
 */
export const focusWhenDialogOpens = (el: HTMLElement | null) => {
  el?.setAttribute('autofocus', '');
};
