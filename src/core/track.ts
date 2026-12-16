// src/core/track.ts: how tracked components tell @kiui/react/tracking that they acted. No React here, so @kiui/react/tracking has no dependencies

/** The actions KiUI components report. Apps can announce their own, such as 'open' or 'view' */
export type TrackAction = 'click' | 'change' | 'submit' | (string & {});

/** The DOM event a tracked component dispatches on itself. observeTracking listens for it, and nothing documents it */
export const TRACK_EVENT = 'kiui:track';

/** Tells observeTracking that a tracked element acted. Nothing else in KiUI listens */
export const announce = (el: Element, action: TrackAction) =>
  // composed, so it leaves a shadow root and an app's web components don't hide KiUI inside them
  el.dispatchEvent(new CustomEvent<TrackAction>(TRACK_EVENT, { bubbles: true, composed: true, detail: action }));
