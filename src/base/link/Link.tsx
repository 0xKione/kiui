// src/base/link/Link.tsx: navigates, and always renders an <a> (or the router link it wraps)
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn, dataIds, type BaseProps } from '../../core';
import { buttonVariants, type ButtonColor, type ButtonSize, type ButtonVariant } from '../button';

export const linkVariants = cva(
  'underline-offset-4 focus-visible:outline-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
  {
    variants: {
      variant: {
        // Hover changes the underline, not the color, so contrast stays the same in every theme
        inline: 'text-link underline hover:decoration-2 aria-disabled:hover:decoration-auto',
        standalone: 'text-link font-medium hover:underline aria-disabled:hover:no-underline',
      },
    },
    defaultVariants: { variant: 'inline' },
  },
);

export type LinkTextVariant = 'inline' | 'standalone';
export type LinkVariant = LinkTextVariant | ButtonVariant;
export type LinkColor = ButtonColor;
export type LinkSize = ButtonSize;

const isTextVariant = (v: LinkVariant): v is LinkTextVariant => v === 'inline' || v === 'standalone';

export type LinkProps = Omit<React.ComponentProps<'a'>, 'href' | 'color' | 'aria-disabled'> &
  BaseProps & {
    /** `inline` and `standalone` look like text; any Button variant looks like that button */
    variant?: LinkVariant;
    /** Applies to the Button variants only */
    color?: LinkColor;
    /** Applies to the Button variants only */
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
  asChild, variant = 'inline', color, size, href, className, testId, trackingId, ...rest
}: LinkProps) => {
  const Comp = asChild ? Slot : 'a';
  const look = isTextVariant(variant) ? linkVariants({ variant }) : buttonVariants({ variant, color, size });
  const isDisabled = rest['aria-disabled'] === true || rest['aria-disabled'] === 'true';
  // An <a> without href has no role, so a disabled link states it
  const destination = isDisabled ? { role: 'link' } : { href };
  return (
    <Comp
      className={cn(look, className)}
      {...dataIds({ testId, trackingId })}
      {...(asChild ? undefined : destination)}
      {...rest}
    />
  );
};
