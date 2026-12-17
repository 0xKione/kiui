// src/base/code/Code.tsx: code in a sentence, and Pre for a block of it
import { cn, dataIds, type BaseProps } from '../../core';

export type CodeProps = React.ComponentProps<'code'> & BaseProps;

export const Code = ({ className, testId, trackingId, ...rest }: CodeProps) => (
  <code
    // Inside a Pre, the Pre draws the background
    className={cn(
      'rounded-sm bg-surface-sunken px-1 py-0.5 font-mono in-[pre]:bg-transparent in-[pre]:p-0',
      className,
    )}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);

export type PreProps = React.ComponentProps<'pre'> & BaseProps;

/** Keeps spaces and line breaks, and scrolls sideways when a line is too long. Put a Code inside it */
export const Pre = ({ className, testId, trackingId, ...rest }: PreProps) => (
  <pre
    // Safari's keyboard users can't reach a scrolling area without it
    tabIndex={0}
    className={cn(
      'overflow-x-auto rounded-md bg-surface-sunken p-4 font-mono text-sm outline-ring focus-visible:outline-2 focus-visible:outline-offset-2',
      className,
    )}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
