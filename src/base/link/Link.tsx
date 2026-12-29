'use client';
// src/base/link/Link.tsx: navigates, and always renders an <a> (or the router link it wraps)
import { Slot } from '@radix-ui/react-slot';
import { announce, cn, dataIds, type BaseProps } from '../../core';
import { buttonVariants, type ButtonColor, type ButtonSize, type ButtonVariant } from '../button';
import { tagVariants } from '../tag';
import { linkVariants } from './variants';

export type LinkTextVariant = 'inline' | 'standalone';
export type LinkVariant = LinkTextVariant | 'pill' | ButtonVariant;
export type LinkColor = ButtonColor;
export type LinkSize = ButtonSize;

const isTextVariant = (v: LinkVariant): v is LinkTextVariant => v === 'inline' || v === 'standalone';

const lookOf = (variant: LinkVariant, color?: LinkColor, size?: LinkSize) => {
  if (isTextVariant(variant)) {
    return linkVariants({ variant });
  }
  if (variant === 'pill') {
    return cn(tagVariants({ color, size }), linkVariants({ variant }));
  }
  return buttonVariants({ variant, color, size });
};

export type LinkProps = Omit<React.ComponentProps<'a'>, 'href' | 'color' | 'aria-disabled'> &
  BaseProps & {
    /** `inline` and `standalone` look like text, `pill` like a Tag, and any Button variant like that button */
    variant?: LinkVariant;
    /** Applies to `pill` and the Button variants */
    color?: LinkColor;
    /** Applies to `pill` and the Button variants */
    size?: LinkSize;
    /**
     * Makes the link look disabled and leaves out its `href`, so it can't navigate.
     * With `asChild` it changes only the look: the child still has its own destination
     */
    'aria-disabled'?: React.AriaAttributes['aria-disabled'];
  } & (
    | { href: string; asChild?: false }
    | { asChild: true; href?: never } // the child (a router link) owns the destination
  );

export const Link = ({
  asChild, variant = 'inline', color, size, href, className, testId, trackingId, onClick, ...rest
}: LinkProps) => {
  const Comp = asChild ? Slot : 'a';
  const look = lookOf(variant, color, size);
  const isDisabled = rest['aria-disabled'] === true || rest['aria-disabled'] === 'true';
  // An <a> without href has no role, so a disabled link states it
  const destination = isDisabled ? { role: 'link' } : { href };
  return (
    <Comp
      className={cn(look, className)}
      {...dataIds({ testId, trackingId })}
      {...(asChild ? undefined : destination)}
      {...rest}
      // With asChild, Slot runs the child's own onClick first
      onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        if (trackingId) {
          announce(event.currentTarget, 'click');
        }
      }}
    />
  );
};
