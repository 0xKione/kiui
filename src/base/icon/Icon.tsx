// src/base/icon/Icon.tsx: a react-icons icon with KiUI's colors and sizes
import { cva, type VariantProps } from 'class-variance-authority';
import type { IconType as ReactIcon } from 'react-icons';
import { cn, dataIds, type BaseProps } from '../../core';
import { icons } from './icons';

// inline-block, because Tailwind's reset makes every svg a block, which would break a line of text
export const iconVariants = cva('inline-block shrink-0 align-text-bottom', {
  variants: {
    color: {
      default: '', // inherits, so an icon matches the Button, Link or Text around it
      primary: 'text-primary',
      secondary: 'text-secondary',
      tertiary: 'text-tertiary',
      brand: 'text-brand',
      link: 'text-link',
      confirm: 'text-confirm',
      warning: 'text-warning',
      danger: 'text-danger',
    },
    // Without a size, the icon is 1em: as tall as the text around it
    size: { sm: 'size-4', md: 'size-5', lg: 'size-6' },
  },
  defaultVariants: { color: 'default' },
});

export type IconVariants = VariantProps<typeof iconVariants>;
export type IconColor = NonNullable<IconVariants['color']>;
export type IconSize = NonNullable<IconVariants['size']>;
export type IconType = keyof typeof icons; // 'check' | 'close' | 'plus' | …

// svg has its own color and type attributes, which KiUI's props replace
export type IconProps = Omit<React.ComponentProps<'svg'>, 'color' | 'type' | 'children'> &
  IconVariants &
  BaseProps & {
    /** Names the icon for screen readers, and shows as a tooltip. Without a name, the icon is hidden from them */
    title?: string;
  } & (
    | {
        /** One of the built-in icons */
        type: IconType;
        icon?: never;
      }
    | {
        /** Any other icon, imported from react-icons */
        icon: ReactIcon;
        type?: never;
      }
  );

export const Icon = ({ type, icon, color, size, className, testId, trackingId, ...rest }: IconProps) => {
  const Comp = icon ?? icons[type];
  const isNamed = Boolean(rest['aria-label'] || rest['aria-labelledby'] || rest.title);
  return (
    <Comp
      className={cn(iconVariants({ color, size }), className)}
      {...dataIds({ testId, trackingId })}
      {...(isNamed ? { role: 'img' } : { 'aria-hidden': true })}
      {...rest}
    />
  );
};
