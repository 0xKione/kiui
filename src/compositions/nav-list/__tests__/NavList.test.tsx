import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { NavList, NavListGroup, NavListLink } from '../NavList';

const Docs = (props: { testId?: string }) => (
  <NavList aria-label="Docs" testId={props.testId}>
    <NavListLink href="/" aria-current="page" testId="home">Home</NavListLink>
    <NavListGroup label="Guides" open testId="guides" trackingId="docs.guides">
      <NavListLink href="/guides/forms" testId="forms">Forms</NavListLink>
      <NavListGroup label="Advanced">
        <NavListLink href="/guides/theme">Theme</NavListLink>
      </NavListGroup>
    </NavListGroup>
  </NavList>
);

describe('NavList', () => {
  it('should be a navigation landmark holding a list of links', async () => {
    render(<Docs />);
    const nav = await screen.findByRole('navigation', { name: 'Docs' });
    expect(within(nav).getAllByRole('list')[0]).toBeInTheDocument();
    expect(await within(nav).findByRole('link', { name: 'Forms' })).toHaveAttribute('href', '/guides/forms');
  });

  it('should mark the current page', async () => {
    render(<Docs />);
    expect(await screen.findByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(await screen.findByRole('link', { name: 'Forms' })).not.toHaveAttribute('aria-current');
  });

  it('should open and close a group from its summary', async () => {
    render(<Docs />);
    const summary = await screen.findByText('Advanced');
    const group = summary.closest('details');
    expect(group).not.toHaveAttribute('open');
    await userEvent.click(summary);
    expect(group).toHaveAttribute('open');
  });

  it('should put test IDs on the Nav, each link and each group summary', async () => {
    render(<Docs testId="x" />);
    expect(await screen.findByTestId('x')).toBe(await screen.findByRole('navigation', { name: 'Docs' }));
    expect(await screen.findByTestId('home')).toBe(await screen.findByRole('link', { name: 'Home' }));
    expect((await screen.findByTestId('guides')).tagName).toBe('SUMMARY');
    expect(await screen.findByTestId('guides__list')).toHaveTextContent('Forms');
  });

  it("should put a group's tracking ID on its Disclosure", async () => {
    render(<Docs />);
    expect((await screen.findByText('Guides')).closest('details')).toHaveAttribute('data-track-id', 'docs.guides');
  });

  it("should take a router's link with asChild", async () => {
    render(
      <NavList aria-label="Docs">
        <NavListLink asChild aria-current="page"><a href="/routed">Routed</a></NavListLink>
      </NavList>,
    );
    expect(await screen.findByRole('link', { name: 'Routed' })).toHaveAttribute('aria-current', 'page');
  });

  it('should render', async () => {
    render(<Docs testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject a missing name and a variant', async () => {
    render(
      // @ts-expect-error: a page can have several navigation landmarks, so each needs a name
      <NavList>
        {/* @ts-expect-error: every link has the same look */}
        <NavListLink href="/" variant="pill">Home</NavListLink>
      </NavList>,
    );
    expect(await screen.findByRole('navigation')).toBeInTheDocument();
  });

  it('should have no axe violations', async () => {
    const { container } = render(<Docs />);
    await screen.findByRole('navigation', { name: 'Docs' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
