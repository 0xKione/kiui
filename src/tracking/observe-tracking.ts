// src/tracking/observe-tracking.ts: published as @kiui/react/tracking
// Only track.ts from core, so the build doesn't pull in cn() and its dependencies
import { TRACK_EVENT, type TrackAction } from '../core/track';

export { announce, type TrackAction } from '../core/track';

export type TrackEvent = {
  /** `data-track-id` */
  id: string;
  /** What the element reported: 'click', 'change', 'submit', or an app's own action */
  action: TrackAction;
  /** The tracked element's tag: 'button', 'a', … */
  element: string;
  /** Every other `data-track-*`: data-track-plan="pro" gives { plan: 'pro' } */
  props: Record<string, string>;
  /** Links only */
  href?: string;
};

// The capital keeps out data-trackable and data-tracking-*, which aren't ours
const isTrackProp = (key: string) => /^track[A-Z]/.test(key) && key !== 'trackId';
const propName = (key: string) => key.charAt(5).toLowerCase() + key.slice(6);

/**
 * Reports what tracked KiUI components announce inside `root`, and what an app announces with `announce`.
 * Returns a function that stops it. Pass `document`: a smaller root doesn't hear what a portal renders outside it
 */
export const observeTracking = (root: Document | HTMLElement, send: (event: TrackEvent) => void) => {
  const listener = (event: Event) => {
    // Not event.target, which is the shadow host once the event leaves a shadow root
    const el = event.composedPath()[0];
    if (!(el instanceof HTMLElement) || !(event instanceof CustomEvent) || typeof event.detail !== 'string') {
      return;
    }
    const id = el.dataset.trackId;
    if (!id) {
      return;
    }
    const props = Object.entries(el.dataset)
      .filter(([key]) => isTrackProp(key))
      .map(([key, value]) => [propName(key), value ?? '']);
    send({
      id,
      action: event.detail,
      element: el.tagName.toLowerCase(),
      props: Object.fromEntries(props),
      href: el.getAttribute('href') ?? undefined,
    });
  };
  root.addEventListener(TRACK_EVENT, listener);
  return () => root.removeEventListener(TRACK_EVENT, listener);
};
