// src/base/status/Status.tsx: a message that screen readers read out when it changes
import { cn, dataIds, type BaseProps } from '../../core';

export type StatusProps = React.ComponentProps<'div'> &
  BaseProps & {
    /** Shows it on the page too. It's for screen readers only by default */
    visible?: boolean;
  };

/** Render it empty, then change its message. One that appears with its message already in it may not be read */
export const Status = ({ visible = false, className, testId, trackingId, ...rest }: StatusProps) => (
  <div
    role="status"
    className={cn(!visible && 'sr-only', className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
