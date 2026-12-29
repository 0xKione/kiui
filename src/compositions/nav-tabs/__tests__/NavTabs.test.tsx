import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Button } from '../../../base/button';
import { NavTab, NavTabs } from '../NavTabs';

const Files = (props: { testId?: string }) => (
  <NavTabs aria-label="Open files" testId={props.testId}>
    <NavTab
      href="/button"
      aria-current="page"
      testId="button-tab"
      trackingId="files.button"
      end={<Button variant="ghost" size="sm" aria-label="Close Button.tsx">×</Button>}
    >
      Button.tsx
    </NavTab>
    <NavTab href="/link" testId="link-tab">Link.tsx</NavTab>
  </NavTabs>
);

describe('NavTabs', () => {
  afterEach(() => {
    // jsdom has none, so the tests that need one add it
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  it('should be a navigation landmark holding a list of links, not ARIA tabs', async () => {
    render(<Files />);
    const nav = await screen.findByRole('navigation', { name: 'Open files' });
    expect(within(nav).getAllByRole('listitem')).toHaveLength(2);
    expect(within(nav).getAllByRole('link')).toHaveLength(2);
    expect(screen.queryByRole('tab')).toBeNull();
  });

  it('should mark the current tab', async () => {
    render(<Files />);
    expect(await screen.findByRole('link', { name: 'Button.tsx' })).toHaveAttribute('aria-current', 'page');
  });

  it('should put end beside the link, not inside it', async () => {
    render(<Files />);
    const link = await screen.findByRole('link', { name: 'Button.tsx' });
    const close = await screen.findByRole('button', { name: 'Close Button.tsx' });
    expect(link.contains(close)).toBe(false);
    expect(link.parentElement).toBe(close.parentElement);
  });

  it('should move between tabs and their end with Tab', async () => {
    render(<Files />);
    await userEvent.tab();
    expect(await screen.findByRole('link', { name: 'Button.tsx' })).toHaveFocus();
    await userEvent.tab();
    expect(await screen.findByRole('button', { name: 'Close Button.tsx' })).toHaveFocus();
    await userEvent.tab();
    expect(await screen.findByRole('link', { name: 'Link.tsx' })).toHaveFocus();
  });

  it('should put test and tracking IDs on the Nav and each link', async () => {
    render(<Files testId="x" />);
    expect(await screen.findByTestId('x')).toBe(await screen.findByRole('navigation', { name: 'Open files' }));
    const link = await screen.findByTestId('button-tab');
    expect(link).toBe(await screen.findByRole('link', { name: 'Button.tsx' }));
    expect(link).toHaveAttribute('data-track-id', 'files.button');
  });

  it('should scroll a tab, or its end, into view when the keyboard focuses it', async () => {
    const scrolled: Element[] = [];
    Element.prototype.scrollIntoView = function scrollIntoView(this: Element) { scrolled.push(this); };
    render(<Files />);
    await userEvent.tab();
    await userEvent.tab();
    expect(scrolled).toEqual([
      await screen.findByRole('link', { name: 'Button.tsx' }),
      await screen.findByRole('button', { name: 'Close Button.tsx' }),
    ]);
  });

  it('should not scroll a tab that a click focuses', async () => {
    const scrollIntoView = vi.fn<() => void>();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<Files />);
    const link = await screen.findByRole('link', { name: 'Link.tsx' });
    // In jsdom any focus is :focus-visible. In a browser a click's isn't
    const matches = link.matches.bind(link) as (selectors: string) => boolean;
    vi.spyOn(link, 'matches').mockImplementation((selectors: string) => selectors !== ':focus-visible' && matches(selectors));
    await userEvent.click(link);
    expect(link).toHaveFocus();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it.each(['page', 'true', 'location'] as const)('should mark the tab with aria-current="%s"', async (current) => {
    render(<NavTabs aria-label="Sections"><NavTab href="#work" aria-current={current}>Work</NavTab></NavTabs>);
    expect(await screen.findByRole('listitem')).toMatchSnapshot();
  });

  it('should render', async () => {
    render(<Files testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject a missing name', async () => {
    // @ts-expect-error: a page can have several navigation landmarks, so each needs a name
    render(<NavTabs><NavTab href="/">Home</NavTab></NavTabs>);
    expect(await screen.findByRole('navigation')).toBeInTheDocument();
  });

  it('should have no axe violations', async () => {
    const { container } = render(<Files />);
    await screen.findByRole('navigation', { name: 'Open files' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
