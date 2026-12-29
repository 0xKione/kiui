import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Button } from '../../../base/button';
import { Dialog } from '../../../base/dialog';
import { Icon } from '../../../base/icon';
import { TRACK_EVENT } from '../../../core';
import { Menu, MenuItem, MenuLink, toAnchorName, type MenuProps } from '../Menu';

const isOpen = (menu: HTMLElement) => menu.matches(':popover-open');

const Options = ({ children, ...props }: Partial<MenuProps>) => (
  <Menu id="options" trigger={<Button>Options</Button>} testId="x" {...props}>
    {children ?? (
      <>
        <MenuItem>Rename</MenuItem>
        <MenuItem disabled>Move</MenuItem>
        <MenuItem>Duplicate</MenuItem>
        <MenuLink href="/settings">Settings</MenuLink>
      </>
    )}
  </Menu>
);

/** Opens the menu with a click, and waits for the first item to take focus */
const openMenu = async () => {
  const user = userEvent.setup();
  const trigger = await screen.findByRole('button', { name: 'Options' });
  await user.click(trigger);
  const menu = await screen.findByTestId('x');
  await waitFor(() => expect(menu.querySelector('[role^="menuitem"]')).toHaveFocus());
  return { user, trigger, menu };
};

describe('Menu', () => {
  it('should connect the trigger and the menu through the id', async () => {
    render(<Options />);
    const { trigger } = await openMenu();
    const menu = await screen.findByRole('menu', { name: 'Options' });
    expect(trigger).toHaveAttribute('id', 'options-trigger');
    expect(trigger).toHaveAttribute('popovertarget', 'options-menu');
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(menu).toHaveAttribute('id', 'options-menu');
    expect(menu).toHaveAttribute('popover', 'auto');
  });

  it("should keep the trigger's own id, and name the menu after it", async () => {
    render(<Options trigger={<Button id="more">Options</Button>} />);
    const { trigger } = await openMenu();
    expect(trigger).toHaveAttribute('id', 'more');
    expect(await screen.findByRole('menu', { name: 'Options' })).toBeInTheDocument();
  });

  it('should make its own ids without one', async () => {
    render(
      <>
        <Menu trigger={<Button>First</Button>}><MenuItem>One</MenuItem></Menu>
        <Menu trigger={<Button>Second</Button>}><MenuItem>Two</MenuItem></Menu>
      </>,
    );
    // A closed menu is hidden, and a hidden element has no name, so this follows the IDs
    const [first, second] = await screen.findAllByRole('menu', { hidden: true });
    const trigger = await screen.findByRole('button', { name: 'First' });
    expect(first!.id).not.toBe(second!.id);
    expect(trigger).toHaveAttribute('popovertarget', first!.id);
    expect(first).toHaveAttribute('aria-labelledby', trigger.id);
  });

  it.each([':r1:', '«r1»', '_r_1_'])('should make a CSS anchor name from the React id %s', (id) => {
    expect(toAnchorName(id)).toMatch(/^--menu-\w+$/);
  });

  it('should open on a click and focus the first item', async () => {
    render(<Options />);
    const { menu } = await openMenu();
    expect(isOpen(menu)).toBe(true);
    expect(await screen.findByRole('menuitem', { name: 'Rename' })).toHaveFocus();
  });

  it('should move with the arrow keys, wrap around, and skip disabled items', async () => {
    render(<Options />);
    const { user } = await openMenu();
    await user.keyboard('{ArrowDown}');
    expect(await screen.findByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(await screen.findByRole('menuitem', { name: 'Settings' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(await screen.findByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(await screen.findByRole('menuitem', { name: 'Settings' })).toHaveFocus();
  });

  it('should jump with Home and End', async () => {
    render(<Options />);
    const { user } = await openMenu();
    await user.keyboard('{End}');
    expect(await screen.findByRole('menuitem', { name: 'Settings' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(await screen.findByRole('menuitem', { name: 'Rename' })).toHaveFocus();
  });

  it('should close on Tab, and keep focus on the trigger', async () => {
    render(<Options />);
    const { menu, trigger } = await openMenu();
    await userEvent.keyboard('{Tab}');
    expect(isOpen(menu)).toBe(false);
    expect(trigger).toHaveFocus();
  });

  // hidePopover() stands in for Escape, which jsdom doesn't handle
  it('should focus the trigger when it closes with focus inside', async () => {
    render(<Options />);
    const { menu, trigger } = await openMenu();
    menu.hidePopover();
    expect(trigger).toHaveFocus();
  });

  it('should leave focus alone when it closes with focus outside', async () => {
    render(<><Options /><input aria-label="Search" /></>);
    const { menu } = await openMenu();
    const search = await screen.findByRole('textbox', { name: 'Search' });
    search.focus();
    menu.hidePopover();
    expect(search).toHaveFocus();
  });

  it("should close before an item's onClick runs, with focus on the trigger", async () => {
    let seen: [boolean, Element | null] | undefined;
    render(
      <Options>
        <MenuItem onClick={() => { seen = [isOpen(screen.getByTestId('x')), document.activeElement]; }}>Rename</MenuItem>
      </Options>,
    );
    const { user, trigger } = await openMenu();
    await user.click(await screen.findByRole('menuitem', { name: 'Rename' }));
    expect(seen).toEqual([false, trigger]);
  });

  // fireEvent.click focuses nothing, as Safari's click doesn't
  it('should focus the trigger after a click that leaves focus outside the menu, as in Safari', async () => {
    render(<Options />);
    const { trigger } = await openMenu();
    const item = await screen.findByRole('menuitem', { name: 'Rename' });
    (document.activeElement as HTMLElement).blur();
    fireEvent.click(item);
    expect(trigger).toHaveFocus();
  });

  it('should stay open after an item with closeOnClick={false}', async () => {
    const onClick = vi.fn<() => void>();
    render(<Options><MenuItem closeOnClick={false} onClick={onClick}>Wrap lines</MenuItem></Options>);
    const { user, menu } = await openMenu();
    await user.click(await screen.findByRole('menuitem', { name: 'Wrap lines' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(isOpen(menu)).toBe(true);
  });

  it('should make a checked item a menuitemcheckbox', async () => {
    const Wrap = () => {
      const [wrap, setWrap] = useState(false);
      return (
        <Options>
          <MenuItem checked={wrap} closeOnClick={false} onClick={() => setWrap(!wrap)}>Wrap lines</MenuItem>
        </Options>
      );
    };
    render(<Wrap />);
    const { user } = await openMenu();
    const item = await screen.findByRole('menuitemcheckbox', { name: 'Wrap lines' });
    expect(item).not.toBeChecked();
    await user.click(item);
    expect(item).toBeChecked();
  });

  it('should focus an item that stays open after a click that leaves focus outside the menu, as in Safari', async () => {
    const Wrap = () => {
      const [wrap, setWrap] = useState(false);
      return (
        <Options>
          <MenuItem checked={wrap} closeOnClick={false} onClick={() => setWrap(!wrap)}>Wrap lines</MenuItem>
        </Options>
      );
    };
    render(<Wrap />);
    await openMenu();
    const item = await screen.findByRole('menuitemcheckbox', { name: 'Wrap lines' });
    (document.activeElement as HTMLElement).blur();
    fireEvent.click(item);
    expect(item).toBeChecked();
    expect(item).toHaveFocus();
  });

  it('should close when a MenuLink is clicked', async () => {
    render(<Options><MenuLink href="#settings">Settings</MenuLink></Options>);
    const { user, menu } = await openMenu();
    const link = await screen.findByRole('menuitem', { name: 'Settings' });
    expect(link).toHaveAttribute('href', '#settings');
    await user.click(link);
    expect(isOpen(menu)).toBe(false);
  });

  it('should return focus to the trigger after an item opens a Dialog that closes', async () => {
    const Rename = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Options><MenuItem onClick={() => setOpen(true)}>Rename</MenuItem></Options>
          <Dialog aria-label="Rename" open={open} onClose={() => setOpen(false)}>
            <Button onClick={() => setOpen(false)}>Done</Button>
          </Dialog>
        </>
      );
    };
    render(<Rename />);
    const { user, trigger } = await openMenu();
    await user.click(await screen.findByRole('menuitem', { name: 'Rename' }));
    expect(await screen.findByRole('dialog', { name: 'Rename' })).toBeInTheDocument();
    // The browser returns focus to what had it when the Dialog opened. jsdom doesn't, so this checks that moment
    expect(trigger).toHaveFocus();
  });

  it("should keep the trigger's own ref, onClick and tracking", async () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn<() => void>();
    const heard: string[] = [];
    const listener = (event: Event) => heard.push((event as CustomEvent<string>).detail);
    document.addEventListener(TRACK_EVENT, listener);
    render(<Options trigger={<Button ref={ref} onClick={onClick} trackingId="menu.options">Options</Button>} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Options' }));
    document.removeEventListener(TRACK_EVENT, listener);
    expect(ref.current).toBe(await screen.findByRole('button', { name: 'Options' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(heard).toEqual(['click']);
  });

  it('should put testId on the menu, and derive none', async () => {
    const { container } = render(<Options />);
    expect(await screen.findByTestId('x')).toBe(await screen.findByRole('menu', { hidden: true }));
    expect(container.querySelectorAll('[data-testid]')).toHaveLength(1);
  });

  it('should render the menu and its items', async () => {
    render(
      <Options>
        <MenuItem checked>Wrap lines</MenuItem>
        <MenuItem color="danger">Delete</MenuItem>
        <MenuLink href="/files"><Icon type="folder" /> Files</MenuLink>
      </Options>,
    );
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should have no axe violations', async () => {
    const { container } = render(<Options />);
    await openMenu();
    expect(await axe(container)).toHaveNoViolations();
  });
});
