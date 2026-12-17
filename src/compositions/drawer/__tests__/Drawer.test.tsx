import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Button } from '../../../base/button';
import { NavList, NavListLink } from '../../nav-list';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader, type DrawerProps, type DrawerSide } from '..';

const onClose = vi.fn<() => void>();
const sides: DrawerSide[] = ['start', 'end'];

const SiteMenu = (props: Partial<DrawerProps>) => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Menu</Button>
      <Drawer
        open={open}
        onClose={() => {
          onClose();
          setOpen(false);
        }}
        testId="menu"
        {...props}
      >
        <DrawerHeader title="Menu" closeLabel="Close menu" testId="menu-header" />
        <DrawerBody testId="menu-body">
          <NavList aria-label="Main">
            <NavListLink href="/" aria-current="page">Home</NavListLink>
            <NavListLink href="/projects">Projects</NavListLink>
          </NavList>
        </DrawerBody>
        <DrawerFooter testId="menu-footer"><Button variant="outline">Sign out</Button></DrawerFooter>
      </Drawer>
    </>
  );
};

describe('Drawer', () => {
  it("should be named by its header's heading", async () => {
    render(<SiteMenu />);
    const drawer = await screen.findByRole('dialog', { name: 'Menu' });
    expect(await within(drawer).findByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('should derive the heading ID from its id', async () => {
    render(<SiteMenu id="site-menu" />);
    expect(await screen.findByRole('dialog', { name: 'Menu' })).toHaveAttribute('aria-labelledby', 'site-menu-title');
    expect(await screen.findByRole('heading', { name: 'Menu' })).toHaveAttribute('id', 'site-menu-title');
  });

  it("should let a caller's aria-label name it instead", async () => {
    render(<SiteMenu aria-label="Site menu" />);
    expect(await screen.findByRole('dialog', { name: 'Site menu' })).not.toHaveAttribute('aria-labelledby');
  });

  it('should be named by aria-label without a header', async () => {
    render(<Drawer open onClose={() => {}} aria-label="Filters"><DrawerBody>Filters</DrawerBody></Drawer>);
    expect(await screen.findByRole('dialog', { name: 'Filters' })).toBeInTheDocument();
  });

  it('should close from the header button, and call onClose once', async () => {
    onClose.mockClear();
    render(<SiteMenu />);
    await userEvent.click(await screen.findByRole('button', { name: 'Close menu' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  // The browser focuses an autofocus element when a dialog opens. jsdom doesn't, so this checks the attribute
  it('should have the browser focus its title, not the close button, when it opens', async () => {
    render(<Drawer open onClose={() => {}}><DrawerHeader title="Filters" closeLabel="Close" /></Drawer>);
    const title = await screen.findByRole('heading', { name: 'Filters' });
    expect(title).toHaveAttribute('autofocus');
    expect(title).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('button', { name: 'Close' })).not.toHaveAttribute('autofocus');
  });

  it('should take another heading level', async () => {
    render(<Drawer open onClose={() => {}}><DrawerHeader title="Filters" level={3} closeLabel="Close" /></Drawer>);
    expect(await screen.findByRole('heading', { level: 3, name: 'Filters' })).toBeInTheDocument();
  });

  it('should put its testId on the dialog, and each part its own', async () => {
    render(<SiteMenu />);
    expect(await screen.findByTestId('menu')).toBe(await screen.findByRole('dialog', { name: 'Menu' }));
    expect(await screen.findByTestId('menu-header__title')).toHaveTextContent('Menu');
    expect(await screen.findByTestId('menu-header__close')).toBe(await screen.findByRole('button', { name: 'Close menu' }));
    expect(await within(await screen.findByTestId('menu-body')).findByRole('link', { name: 'Projects' })).toBeInTheDocument();
    expect(await within(await screen.findByTestId('menu-footer')).findByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  it.each(sides)('should render against the %s side', async (side) => {
    render(<SiteMenu id="site-menu" side={side} />);
    expect(await screen.findByTestId('menu')).toMatchSnapshot();
  });

  it('should reject size, a missing closeLabel and padding on the parts', async () => {
    render(
      // @ts-expect-error: a drawer is as tall as the screen and has one width
      <Drawer open onClose={() => {}} size="lg">
        {/* @ts-expect-error: the close button needs a name */}
        <DrawerHeader title="Menu" />
        {/* @ts-expect-error: each part sets its own padding */}
        <DrawerBody padding="sm">Body</DrawerBody>
      </Drawer>,
    );
    expect(await screen.findByRole('heading', { name: 'Menu' })).toBeInTheDocument();
  });

  it('should have no axe violations with every part', async () => {
    const { container } = render(<SiteMenu />);
    await screen.findByRole('dialog', { name: 'Menu' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
