// src/base/visually-hidden/VisuallyHidden.tsx: content for screen readers, which isn't shown on the page
import { cn, dataIds, type BaseProps } from '../../core';

export type VisuallyHiddenProps = React.ComponentProps<'span'> &
  BaseProps & {
    /** Shows it while something inside has focus. For skip links */
    focusable?: boolean;
  };

export const VisuallyHidden = ({
  focusable = false, className, testId, trackingId, ...rest
}: VisuallyHiddenProps) => (
  <span
    className={cn('sr-only', focusable && 'focus-within:not-sr-only', className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
