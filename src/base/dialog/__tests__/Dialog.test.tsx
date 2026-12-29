import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef, StrictMode, useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Dialog, type DialogProps } from '../Dialog';
import type { DialogSize } from '../variants';

const sizes: DialogSize[] = ['sm', 'md', 'lg'];

const onClose = vi.fn<() => void>();
beforeEach(() => onClose.mockClear());

/** Long enough for the late close event to arrive */
const settle = () => new Promise((resolve) => { setTimeout(resolve, 20); });

/** Opens from a button, and follows onClose the way an app does */
const App = (props: Partial<Pick<DialogProps, 'closeOnBackdropClick'>>) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Open</button>
      <Dialog
        {...props}
        aria-label="Settings"
        open={open}
        onClose={() => {
          onClose();
          setOpen(false);
        }}
      >
        <button type="button" onClick={() => setOpen(false)}>Done</button>
      </Dialog>
    </>
  );
};

const openApp = async (props?: React.ComponentProps<typeof App>) => {
  render(<App {...props} />);
  fireEvent.click(await screen.findByRole('button', { name: 'Open' }));
  const dialog = await screen.findByRole<HTMLDialogElement>('dialog', { name: 'Settings' });
  // jsdom has no layout, so the dialog gets edges here
  dialog.getBoundingClientRect = () => new DOMRect(100, 100, 200, 200);
  return dialog;
};

const inside = { clientX: 150, clientY: 150 };
const outside = { clientX: 10, clientY: 10 };

// axe skips a closed dialog, so the contract runs on an open one
itHonorsTheBaseContract('Dialog', Dialog, 'dialog', {
  'aria-label': 'Settings', open: true, onClose: () => {}, children: 'Content',
});

describe('Dialog', () => {
  it.each(sizes)('should render the %s size', async (size) => {
    render(<Dialog aria-label="Settings" size={size} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should be closed until open is true', async () => {
    render(<App />);
    await screen.findByRole('button', { name: 'Open' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('should open as a modal, not with the open attribute', async () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    await openApp();
    expect(showModal).toHaveBeenCalledOnce();
    showModal.mockRestore();
  });

  it('should close when open becomes false, and call onClose once', async () => {
    await openApp();
    fireEvent.click(await screen.findByRole('button', { name: 'Done' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    await settle();
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  // close() stands in for Escape, which jsdom doesn't handle
  it('should call onClose once when the browser closes it, and open again', async () => {
    const dialog = await openApp();
    dialog.close();
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    await settle();
    expect(onClose).toHaveBeenCalledOnce();
    fireEvent.click(await screen.findByRole('button', { name: 'Open' }));
    expect(await screen.findByRole('dialog')).toBe(dialog);
  });

  it('should stay open in StrictMode, without calling onClose', async () => {
    render(<StrictMode><Dialog aria-label="Settings" open onClose={onClose} /></StrictMode>);
    await settle();
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  // fireEvent.click focuses nothing, as Safari's click doesn't, and the jsdom stand-in for close() moves no focus
  it('should return focus to the button that opened it, when the click left focus nowhere', async () => {
    const dialog = await (async () => {
      render(<App />);
      const open = await screen.findByRole('button', { name: 'Open' });
      fireEvent.pointerDown(open);
      fireEvent.click(open);
      return screen.findByRole('dialog', { name: 'Settings' });
    })();
    const done = await screen.findByRole('button', { name: 'Done' });
    done.focus();
    fireEvent.click(done);
    await waitFor(() => expect(dialog).not.toBeVisible());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus());
  });

  // Safari's click focuses the nearest parent that can take focus. The browser returns focus to what had it when the
  // dialog opened. jsdom doesn't, so this checks that moment
  it('should give the button focus before opening, when the click focused a parent', async () => {
    render(<main tabIndex={-1}><App /></main>);
    const open = await screen.findByRole('button', { name: 'Open' });
    fireEvent.pointerDown(open);
    screen.getByRole('main').focus();
    fireEvent.click(open);
    await screen.findByRole('dialog', { name: 'Settings' });
    expect(open).toHaveFocus();
  });

  it('should leave focus on a parent of the button when the app moves it there after closing', async () => {
    render(<main tabIndex={-1}><App /></main>);
    const open = await screen.findByRole('button', { name: 'Open' });
    fireEvent.pointerDown(open);
    fireEvent.click(open);
    await screen.findByRole('dialog', { name: 'Settings' });
    const main = screen.getByRole('main');
    fireEvent.click(await screen.findByRole('button', { name: 'Done' }));
    main.focus();
    await settle();
    expect(main).toHaveFocus();
  });

  it('should leave focus alone when something outside the dialog has it after closing', async () => {
    render(<><App /><input aria-label="Search" /></>);
    const open = await screen.findByRole('button', { name: 'Open' });
    fireEvent.pointerDown(open);
    fireEvent.click(open);
    await screen.findByRole('dialog', { name: 'Settings' });
    const search = screen.getByRole('textbox', { name: 'Search' });
    fireEvent.click(await screen.findByRole('button', { name: 'Done' }));
    search.focus();
    await settle();
    expect(search).toHaveFocus();
  });

  it('should open and close by ref', async () => {
    const ref = createRef<HTMLDialogElement>();
    render(<Dialog aria-label="Settings" ref={ref} onClose={onClose} />);
    ref.current?.showModal();
    expect(await screen.findByRole('dialog')).toBe(ref.current);
    ref.current?.close();
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });

  // A dialog that's still open when React removes it loses focus
  it.each(['open', 'a ref'])('should close before it is removed when opened with %s', async (how) => {
    const ref = createRef<HTMLDialogElement>();
    const props = how === 'open' ? { open: true, onClose } : {};
    const { unmount } = render(<Dialog aria-label="Settings" ref={ref} {...props} />);
    const dialog = ref.current!;
    if (!dialog.open) {
      dialog.showModal();
    }
    let wasOnPage: boolean | undefined;
    const close = vi.spyOn(dialog, 'close').mockImplementation(() => {
      wasOnPage ??= dialog.isConnected;
      dialog.open = false;
    });
    unmount();
    expect(close).toHaveBeenCalled();
    expect(wasOnPage).toBe(true);
  });

  it('should close on a backdrop click', async () => {
    const dialog = await openApp();
    fireEvent.pointerDown(dialog, outside);
    fireEvent.click(dialog, outside);
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('should close only the popover inside on a backdrop click, and close on the next one', async () => {
    const dialog = await openApp();
    const menu = document.createElement('div');
    menu.setAttribute('popover', 'auto');
    dialog.append(menu);
    menu.showPopover();
    fireEvent.pointerDown(dialog, outside);
    // The browser closes the popover itself when the button is released
    menu.hidePopover();
    fireEvent.click(dialog, outside);
    expect(dialog.open).toBe(true);
    fireEvent.pointerDown(dialog, outside);
    fireEvent.click(dialog, outside);
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });

  it('should stay open on a backdrop click when closeOnBackdropClick is false', async () => {
    const dialog = await openApp({ closeOnBackdropClick: false });
    fireEvent.pointerDown(dialog, outside);
    fireEvent.click(dialog, outside);
    expect(dialog.open).toBe(true);
  });

  it.each([
    ['a click in its padding', inside, inside],
    ['a press inside that ends outside', inside, outside],
    ['a press outside that ends inside', outside, inside],
  ])('should stay open on %s', async (_, press, release) => {
    const dialog = await openApp();
    fireEvent.pointerDown(dialog, press);
    fireEvent.click(dialog, release);
    expect(dialog.open).toBe(true);
  });

  // Enter and Space click a button at 0,0, which is outside the dialog's edges
  it('should stay open when a button inside is pressed by keyboard', async () => {
    const dialog = await openApp();
    const button = document.createElement('button');
    dialog.append(button);
    fireEvent.pointerDown(dialog, outside);
    fireEvent.click(button, { clientX: 0, clientY: 0 });
    expect(dialog.open).toBe(true);
    button.remove();
  });

  it("should still run the caller's own pointer handlers", async () => {
    const onPointerDown = vi.fn<() => void>();
    const onClick = vi.fn<() => void>();
    render(<Dialog aria-label="Settings" open onClose={onClose} onPointerDown={onPointerDown} onClick={onClick} />);
    const dialog = await screen.findByRole('dialog');
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(onPointerDown).toHaveBeenCalledOnce();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('should reject open without onClose, and a missing name', () => {
    // @ts-expect-error: Escape closes it, so the app has to hear about it
    const withoutOnClose = <Dialog aria-label="Settings" open />;
    // @ts-expect-error: aria-label or aria-labelledby is required
    const withoutName = <Dialog open onClose={onClose} />;
    expect([withoutOnClose, withoutName]).toHaveLength(2);
  });
});
