// src/compositions/nav-list/NavList.tsx: a column of links to a site's pages, in groups that open and close.
// The current page is the link with aria-current="page"
import { Disclosure, DisclosureSummary, type DisclosureProps } from '../../base/disclosure';
import { Link, type LinkProps } from '../../base/link';
import { List, ListItem } from '../../base/list';
import { Nav, type NavProps } from '../../base/nav';
import { childId, cn, type AccessibleName, type DistributiveOmit } from '../../core';

export type NavListProps = Omit<NavProps, keyof AccessibleName> & AccessibleName;

/** The test ID goes on the Nav. Each NavListLink and NavListGroup takes its own */
export const NavList = ({ children, ...rest }: NavListProps) => (
  <Nav {...rest}>
    <List variant="plain" gap="none">{children}</List>
  </Nav>
);

export type NavListLinkProps = DistributiveOmit<LinkProps, 'variant' | 'color' | 'size'>;

/** Link's props, so `asChild` takes a router's link. Mark the current page with `aria-current="page"` */
export const NavListLink = ({ className, ...rest }: NavListLinkProps) => (
  <ListItem>
    <Link
      variant="standalone"
      className={cn(
        // A bar on the start edge marks the current page, so it isn't marked by color alone
        'flex min-h-11 items-center gap-1 border-s-2 border-transparent px-3 py-1.5 font-normal text-secondary hover:text-primary',
        'focus-visible:-outline-offset-2',
        'aria-[current=page]:border-tone aria-[current=page]:font-semibold aria-[current=page]:text-primary',
        className,
      )}
      {...rest}
    />
  </ListItem>
);

export type NavListGroupProps = Omit<DisclosureProps, 'title'> & {
  /** The group's name, which opens and closes it */
  label: string;
};

/**
 * A Disclosure holding more links, or more groups. Pass `open` to the group that holds the current page.
 * Its test ID goes on its summary, and its tracking ID reports when it opens
 */
export const NavListGroup = ({ label, children, testId, ...rest }: NavListGroupProps) => (
  <ListItem>
    <Disclosure {...rest}>
      {/* The links' transparent bar, so the marker lines up with their text. The padding makes it 44px, as they are */}
      <DisclosureSummary className="border-s-2 border-transparent px-3 py-2.5 text-primary focus-visible:-outline-offset-2" testId={testId}>
        {label}
      </DisclosureSummary>
      <List variant="plain" gap="none" className="ps-3" testId={childId(testId, 'list')}>{children}</List>
    </Disclosure>
  </ListItem>
);
