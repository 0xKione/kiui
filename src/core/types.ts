export type BaseProps = {
  /** Stable selector for tests; Rendered as `data-testid` */
  testId?: string;
  /** Analytics key; Rendered as `data-track-id` */
  trackingId?: string;
};

/** Screen readers can't describe the element without a name, so TypeScript asks for one */
export type AccessibleName =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string };

/** Omit that keeps a union's branches apart, such as Link's `href` or `asChild` */
export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
