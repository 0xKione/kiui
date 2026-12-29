'use client';
// src/base/button/Button.tsx: the native button, in KiUI's look
import { announce, cn, dataIds, type BaseProps } from '../../core';
import { buttonVariants, type ButtonVariants } from './variants';

// The HTML color attribute is obsolete, and KiUI's color prop replaces it
export type ButtonProps = Omit<React.ComponentProps<'button'>, 'color'> & ButtonVariants & BaseProps;

export const Button = ({
  variant, color, size, className, testId, trackingId, type = 'button', onClick, ...rest
}: ButtonProps) => (
  <button
    type={type}
    className={cn(buttonVariants({ variant, color, size }), className)}
    {...dataIds({ testId, trackingId })}
    {...rest}
    onClick={(event) => {
      onClick?.(event);
      if (trackingId) {
        announce(event.currentTarget, 'click');
      }
    }}
  />
);
