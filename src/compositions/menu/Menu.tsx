'use client';
// src/compositions/menu/Menu.tsx: a button that opens a list of actions. The browser's popover opens and closes
// it, and Menu adds the arrow keys and puts focus back on the button
import { Slot } from '@radix-ui/react-slot';
import { useCallback, useId, useRef } from 'react';
import { Box, type BoxProps } from '../../base/box';
import { Button, type ButtonProps } from '../../base/button';
import { Icon } from '../../base/icon';
import { Link, type LinkProps } from '../../base/link';
import { cn, setRef, type DistributiveOmit } from '../../core';
import { placeByTrigger } from './place';
import { menuItemVariants, menuVariants } from './variants';

/**
 * A CSS anchor name from a React ID. React 19.0's IDs, such as `:r1:`, aren't valid in CSS, and 19.1's
 * `«r1»` may not be either, so only letters, digits and `_` are kept
 */
export const toAnchorName = (id: string) => `--menu-${id.replace(/\W/g, '')}`;

/** The items that arrow keys and Home and End move between */
const itemsOf = (menu: HTMLElement) =>
  Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')).filter(
    (item) => !item.matches(':disabled') && item.getAttribute('aria-disabled') !== 'true',
  );

export type MenuProps = Omit<BoxProps, 'id' | 'popover' | 'role' | 'padding' | 'aria-labelledby'> & {
  /** Gives the trigger `<id>-trigger` and the menu `<id>-menu`. Without one, Menu makes its own */
  id?: string;
  /** Your Button, which opens the menu. If it has its own `id`, it keeps it, and the menu is named after it */
  trigger: React.ReactElement<{ id?: string }>;
  /** MenuItem and MenuLink */
  children: React.ReactNode;
};

export const Menu = ({ id, trigger, className, style, ref, onKeyDown, children, ...rest }: MenuProps) => {
  const autoId = useId();
  const baseId = id ?? autoId;
  const triggerId = trigger.props.id ?? `${baseId}-trigger`;
  const menuId = `${baseId}-menu`;
  // From useId, not from your id, so any id is safe in CSS
  const anchorName = toAnchorName(autoId);
  const triggerRef = useRef<HTMLElement>(null);

  const fillRefs = useCallback(
    (menu: HTMLDivElement) => {
      const cleanup = setRef(ref, menu);
      const stopPlacing = placeByTrigger(menu, triggerRef);
      // The browser sends toggle once the menu shows
      const onToggle = (event: Event) => {
        if ((event as ToggleEvent).newState === 'open') {
          itemsOf(menu)[0]?.focus();
        }
      };
      // Covers Escape, Tab and choosing an item. A click outside leaves focus where it landed
      const onBeforeToggle = (event: Event) => {
        if ((event as ToggleEvent).newState === 'closed' && menu.contains(document.activeElement)) {
          triggerRef.current?.focus();
        }
      };
      menu.addEventListener('toggle', onToggle);
      menu.addEventListener('beforetoggle', onBeforeToggle);
      return () => {
        menu.removeEventListener('toggle', onToggle);
        menu.removeEventListener('beforetoggle', onBeforeToggle);
        stopPlacing();
        cleanup();
      };
    },
    [ref],
  );

  // A spread, because Slot's own type leaves out popoverTarget
  const triggerProps = {
    id: triggerId,
    popoverTarget: menuId,
    'aria-haspopup': 'menu' as const,
    style: { anchorName } as React.CSSProperties,
  };

  return (
    <>
      <Slot ref={triggerRef} {...triggerProps}>{trigger}</Slot>
      <Box
        ref={fillRefs}
        id={menuId}
        popover="auto"
        role="menu"
        aria-labelledby={triggerId}
        className={cn(menuVariants(), className)}
        style={{ positionAnchor: anchorName, ...style } as React.CSSProperties}
        {...rest}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) {
            return;
          }
          const menu = event.currentTarget;
          // Closing puts focus on the trigger, and it stays there
          if (event.key === 'Tab') {
            event.preventDefault();
            return menu.hidePopover();
          }
          const items = itemsOf(menu);
          const index = items.indexOf(document.activeElement as HTMLElement);
          const last = items.length - 1;
          const next = {
            ArrowDown: index === last ? 0 : index + 1,
            ArrowUp: index <= 0 ? last : index - 1,
            Home: 0,
            End: last,
          }[event.key];
          if (next === undefined || items.length === 0) {
            return;
          }
          event.preventDefault();
          items[next]?.focus();
        }}
      >
        {children}
      </Box>
    </>
  );
};

/**
 * Closes the menu it's in before your onClick runs, so a Dialog it opens returns focus to the trigger. Safari doesn't
 * focus what's clicked, so the item takes focus first, and closing then moves it to the trigger
 */
const closeMenu = (item: HTMLElement) => {
  item.focus();
  item.closest<HTMLElement>('[popover]')?.hidePopover();
};

export type MenuItemProps = Omit<ButtonProps, 'variant' | 'size' | 'role'> & {
  /**
   * Makes it a checkbox item, which screen readers announce as on or off. VoiceOver doesn't announce a change while
   * the item has focus: it reads the new state when focus comes back to the item
   */
  checked?: boolean;
  /** On by default. Turn it off for an item that changes something in place, such as a checked one */
  closeOnClick?: boolean;
};

/** An icon lines up beside the text. Put a long name beside one in a `<span className="truncate">`, so it ends in "…" */
export const MenuItem = ({
  checked, closeOnClick = true, color = 'primary', className, onClick, children, ...rest
}: MenuItemProps) => (
  <Button
    variant="ghost"
    color={color}
    role={checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
    aria-checked={checked}
    // The check mark stays in the line of text, so a long name still ends in "…"
    className={cn(menuItemVariants(), checked !== undefined && 'has-[>svg]:block', className)}
    {...rest}
    onClick={(event) => {
      const item = event.currentTarget;
      // Safari doesn't focus what's clicked, and an item that stays open keeps focus where the keyboard is
      if (closeOnClick) {
        closeMenu(item);
      } else {
        item.focus();
      }
      onClick?.(event);
    }}
  >
    {checked !== undefined && <Icon type="check" className={cn('me-2', !checked && 'invisible')} />}
    {children}
  </Button>
);

export type MenuLinkProps = DistributiveOmit<LinkProps, 'variant' | 'color' | 'size' | 'role'>;

/** A menu item that navigates. Pass `asChild` and your router's link, as with Link. Icons work as in MenuItem */
export const MenuLink = ({ className, onClick, ...rest }: MenuLinkProps) => (
  <Link
    variant="ghost"
    color="primary"
    role="menuitem"
    className={cn(menuItemVariants(), className)}
    {...rest}
    onClick={(event) => {
      closeMenu(event.currentTarget);
      onClick?.(event);
    }}
  />
);
