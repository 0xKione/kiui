// src/tracking/observe-tracking.ts: published as kiui/tracking
export type TrackAction = 'click' | 'change' | 'submit';

export type TrackEvent = {
  /** `data-track-id` */
  id: string;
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

/** Reports events on tracked elements inside `root`. Returns a function that stops it */
export const observeTracking = (root: Document | HTMLElement, send: (event: TrackEvent) => void) => {
  const report = (action: TrackAction) => (event: Event) => {
    if (!(event.target instanceof Element)) return; // an event can be dispatched on document itself
    const el = event.target.closest<HTMLElement>('[data-track-id]');
    if (!el || !root.contains(el)) return;
    const props = Object.entries(el.dataset)
      .filter(([key]) => isTrackProp(key))
      .map(([key, value]) => [propName(key), value ?? '']);
    send({
      id: el.dataset.trackId ?? '',
      action,
      element: el.tagName.toLowerCase(),
      props: Object.fromEntries(props),
      href: el.getAttribute('href') ?? undefined,
    });
  };
  const listeners = (['click', 'change', 'submit'] as const).map((type) => [type, report(type)] as const);
  // Capture, so a handler that stops propagation doesn't hide the event
  listeners.forEach(([type, listener]) => root.addEventListener(type, listener, { capture: true }));
  return () => listeners.forEach(([type, listener]) => root.removeEventListener(type, listener, { capture: true }));
};
