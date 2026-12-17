import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Button } from '../../../base/button';
import { DialogBody, DialogFooter, DialogHeader, ModalDialog, type ModalDialogProps } from '../ModalDialog';

const onClose = vi.fn<() => void>();

const Settings = (props: Partial<ModalDialogProps>) => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <ModalDialog
        open={open}
        onClose={() => {
          onClose();
          setOpen(false);
        }}
        testId="settings"
        {...props}
      >
        <DialogHeader closeLabel="Close settings" testId="settings-header">Settings</DialogHeader>
        <DialogBody testId="settings-body">Choose a theme.</DialogBody>
        <DialogFooter testId="settings-footer">
          <Button variant="outline">Cancel</Button>
          <Button>Save</Button>
        </DialogFooter>
      </ModalDialog>
    </>
  );
};

describe('ModalDialog', () => {
  it("should be named by its header's heading", async () => {
    render(<Settings />);
    const dialog = await screen.findByRole('dialog', { name: 'Settings' });
    expect(await within(dialog).findByRole('heading', { level: 2, name: 'Settings' })).toBeInTheDocument();
  });

  it('should derive the heading ID from its id', async () => {
    render(<Settings id="settings" />);
    expect(await screen.findByRole('dialog', { name: 'Settings' })).toHaveAttribute('aria-labelledby', 'settings-title');
    expect(await screen.findByRole('heading', { name: 'Settings' })).toHaveAttribute('id', 'settings-title');
  });

  it('should give each ModalDialog its own heading ID', async () => {
    render(
      <>
        <ModalDialog open onClose={() => {}}><DialogHeader closeLabel="Close">First</DialogHeader></ModalDialog>
        <ModalDialog><DialogHeader closeLabel="Close">Second</DialogHeader></ModalDialog>
      </>,
    );
    const [first, second] = await screen.findAllByRole('heading', { hidden: true });
    expect(first!.id).not.toBe(second!.id);
  });

  it("should let a caller's aria-label or aria-labelledby name it instead", async () => {
    const { rerender } = render(<Settings aria-label="Preferences" />);
    expect(await screen.findByRole('dialog', { name: 'Preferences' })).not.toHaveAttribute('aria-labelledby');
    rerender(
      <>
        <p id="other">Other name</p>
        <Settings aria-labelledby="other" />
      </>,
    );
    expect(await screen.findByRole('dialog', { name: 'Other name' })).toBeInTheDocument();
  });

  it('should be named by aria-label without a header', async () => {
    render(<ModalDialog open onClose={() => {}} aria-label="Confirm"><DialogBody>Sure?</DialogBody></ModalDialog>);
    expect(await screen.findByRole('dialog', { name: 'Confirm' })).toBeInTheDocument();
  });

  it('should close from the header button, and call onClose once', async () => {
    onClose.mockClear();
    render(<Settings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Close settings' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('should take another heading level', async () => {
    render(<ModalDialog open onClose={() => {}}><DialogHeader level={3} closeLabel="Close">Filters</DialogHeader></ModalDialog>);
    expect(await screen.findByRole('heading', { level: 3, name: 'Filters' })).toBeInTheDocument();
  });

  it('should put its testId on the dialog, and each part its own', async () => {
    render(<Settings />);
    expect(await screen.findByTestId('settings')).toBe(await screen.findByRole('dialog', { name: 'Settings' }));
    expect(await screen.findByTestId('settings-header__title')).toHaveTextContent('Settings');
    expect(await screen.findByTestId('settings-header__close')).toBe(await screen.findByRole('button', { name: 'Close settings' }));
    expect(await screen.findByTestId('settings-body')).toHaveTextContent('Choose a theme.');
    expect(within(await screen.findByTestId('settings-footer')).getAllByRole('button')).toHaveLength(2);
  });

  it('should render a header with no ID outside a ModalDialog', async () => {
    render(<DialogHeader closeLabel="Close">Settings</DialogHeader>);
    expect(await screen.findByRole('heading', { name: 'Settings' })).not.toHaveAttribute('id');
  });

  it('should render its parts', async () => {
    render(<Settings id="settings" className="custom" />);
    expect(await screen.findByTestId('settings')).toMatchSnapshot();
  });

  it('should reject a missing closeLabel and padding on the parts', async () => {
    render(
      <ModalDialog open onClose={() => {}}>
        {/* @ts-expect-error: the close button needs a name */}
        <DialogHeader>Settings</DialogHeader>
        {/* @ts-expect-error: each part sets its own padding */}
        <DialogBody padding="sm">Body</DialogBody>
      </ModalDialog>,
    );
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument();
  });

  it('should have no axe violations with every part', async () => {
    const { container } = render(<Settings />);
    await screen.findByRole('dialog', { name: 'Settings' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
