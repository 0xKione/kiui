'use client';
// src/compositions/nav-tabs/NavTabs.tsx: links in a row of tabs, such as open files. They're links, not ARIA tabs,
// so Tab moves between them. The current one is the link with aria-current, "page" for a page, and "true" or
// "location" for a place in the page
import { Link, type LinkProps } from '../../base/link';
import { List, ListItem } from '../../base/list';
import { Nav, type NavProps } from '../../base/nav';
import { cn, type AccessibleName, type DistributiveOmit } from '../../core';

export type NavTabsProps = Omit<NavProps, keyof AccessibleName> & AccessibleName;

/** Scrolls sideways when the tabs don't fit. The test ID goes on the Nav, and each NavTab takes its own */
export const NavTabs = ({ children, ...rest }: NavTabsProps) => (
  <Nav {...rest}>
    <List
      variant="plain"
      gap="none"
      // The line under the tabs is a shadow, so the current tab's bar can cover it without overflowing the scroll
      className="flex-row overflow-x-auto shadow-[inset_0_-1px_0_var(--color-border)]"
      // Browsers can leave a tab that keyboard focus reaches partly out of view
      onFocus={({ target }) => {
        // jsdom has no scrollIntoView
        if (target.matches(':focus-visible')) {
          target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        }
      }}
    >
      {children}
    </List>
  </Nav>
);

export type NavTabProps = DistributiveOmit<LinkProps, 'variant' | 'color' | 'size'> & {
  /** Beside the link, never inside it, such as a button that closes the tab */
  end?: React.ReactNode;
};

/** Link's props, so `asChild` takes a router's link. Its test ID and tracking ID go on the link */
export const NavTab = ({ end, className, ...rest }: NavTabProps) => (
  <ListItem
    // A bar under the current tab, so it isn't marked by color alone
    className={cn(
      'flex shrink-0 items-center border-b-2 border-transparent',
      'has-[[aria-current=page]]:border-tone has-[[aria-current=true]]:border-tone has-[[aria-current=location]]:border-tone',
      end && 'pe-1',
    )}
  >
    <Link
      variant="standalone"
      className={cn(
        // The gap stands in for a space between text and an element, which flex drops
        'inline-flex min-h-11 items-center gap-1 px-3 font-normal whitespace-nowrap text-secondary hover:text-primary',
        'aria-[current=page]:text-primary aria-[current=true]:text-primary aria-[current=location]:text-primary',
        // Closer to its own end than to the next tab
        end && 'pe-1',
        // Inside the tab, because the scrolling row cuts off anything outside it
        'focus-visible:-outline-offset-2',
        className,
      )}
      {...rest}
    />
    {end}
  </ListItem>
);
