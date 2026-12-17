// src/base/nav/Nav.tsx: a block of links that move around the site
import { dataIds, type BaseProps } from '../../core';

export type NavProps = React.ComponentProps<'nav'> & BaseProps;

/** Name it with `aria-label` when a page has more than one, such as "Main" and "Docs" */
export const Nav = ({ testId, trackingId, ...rest }: NavProps) => (
  <nav {...dataIds({ testId, trackingId })} {...rest} />
);
