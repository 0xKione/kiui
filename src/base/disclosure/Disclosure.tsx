'use client';
// src/base/disclosure/Disclosure.tsx: content that opens and closes under its summary
import { useRef } from 'react';
import { announce, cn, dataIds, type BaseProps } from '../../core';

export type DisclosureProps = React.ComponentProps<'details'> & BaseProps;

/** Give several the same `name`, and opening one closes the others. Start it with a DisclosureSummary */
export const Disclosure = ({ open, onToggle, testId, trackingId, ...rest }: DisclosureProps) => {
  const wasOpen = useRef(Boolean(open));
  return (
    <details
      open={open}
      {...dataIds({ testId, trackingId })}
      {...rest}
      onToggle={(event) => {
        onToggle?.(event);
        const isOpen = event.currentTarget.open;
        // Only when this one has just opened. One that starts open fires a toggle too, and React also
        // calls this for a Disclosure inside it
        if (trackingId && isOpen && !wasOpen.current) {
          announce(event.currentTarget, 'open');
        }
        wasOpen.current = isOpen;
      }}
    />
  );
};

export type DisclosureSummaryProps = React.ComponentProps<'summary'> & BaseProps;

export const DisclosureSummary = ({ className, testId, trackingId, ...rest }: DisclosureSummaryProps) => (
  <summary
    // No display class, because any other display hides the browser's marker
    className={cn(
      'cursor-pointer font-medium outline-ring focus-visible:outline-2 focus-visible:outline-offset-2',
      className,
    )}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
