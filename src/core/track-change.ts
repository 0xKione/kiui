// src/core/track-change.ts: the React side of tracking, kept out of track.ts so @kiui/react/tracking doesn't import React
import { useCallback } from 'react';
import { announce } from './track';

/** Fills an object ref or calls a callback ref, and returns what undoes it */
export const setRef = <T>(ref: React.Ref<T> | undefined, value: T): (() => void) => {
  if (typeof ref === 'function') {
    const cleanup = ref(value);
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  if (ref) {
    ref.current = value;
  }
  return () => {
    if (ref) {
      ref.current = null;
    }
  };
};

/**
 * The caller's ref, plus a native change listener when the element is tracked.
 * React's onChange fires on every keystroke in a text field, and the native change once, when it loses focus
 */
export const useTrackChange = <T extends HTMLElement>(ref: React.Ref<T> | undefined, trackingId?: string) =>
  useCallback(
    (el: T) => {
      const cleanup = setRef(ref, el);
      if (!trackingId) {
        return cleanup;
      }
      const onChange = () => announce(el, 'change');
      el.addEventListener('change', onChange);
      return () => {
        el.removeEventListener('change', onChange);
        cleanup();
      };
    },
    [ref, trackingId],
  );
