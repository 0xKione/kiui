import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Button } from '../../../base/button';
import { Icon } from '../../../base/icon';
import { ModalDialogBody, ModalDialogFooter, ModalDialogHeader, ModalDialog, type ModalDialogProps } from '../ModalDialog';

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
        <ModalDialogHeader title="Settings" closeLabel="Close settings" testId="settings-header" />
        <ModalDialogBody testId="settings-body">Choose a theme.</ModalDialogBody>
        <ModalDialogFooter testId="settings-footer">
          <Button variant="outline">Cancel</Button>
          <Button>Save</Button>
        </ModalDialogFooter>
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

  it('should be named by the text of a title with an icon', async () => {
    render(
      <ModalDialog open onClose={() => {}}>
        <ModalDialogHeader title={<><Icon type="file" testId="icon" /> Button.tsx</>} closeLabel="Close" />
      </ModalDialog>,
    );
    await screen.findByRole('dialog', { name: 'Button.tsx' });
    const title = await screen.findByRole('heading', { level: 2, name: 'Button.tsx' });
    expect(await within(title).findByTestId('icon')).toBeInTheDocument();
  });

  it('should derive the heading ID from its id', async () => {
    render(<Settings id="settings" />);
    expect(await screen.findByRole('dialog', { name: 'Settings' })).toHaveAttribute('aria-labelledby', 'settings-title');
    expect(await screen.findByRole('heading', { name: 'Settings' })).toHaveAttribute('id', 'settings-title');
  });

  it('should give each ModalDialog its own heading ID', async () => {
    render(
      <>
        <ModalDialog open onClose={() => {}}><ModalDialogHeader title="First" closeLabel="Close" /></ModalDialog>
        <ModalDialog><ModalDialogHeader title="Second" closeLabel="Close" /></ModalDialog>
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
    render(<ModalDialog open onClose={() => {}} aria-label="Confirm"><ModalDialogBody>Sure?</ModalDialogBody></ModalDialog>);
    expect(await screen.findByRole('dialog', { name: 'Confirm' })).toBeInTheDocument();
  });

  it('should close from the header button, and call onClose once', async () => {
    onClose.mockClear();
    render(<Settings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Close settings' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  // The browser focuses an autofocus element when a dialog opens. jsdom doesn't, so this checks the attribute
  it('should have the browser focus its title, not the close button, when it opens', async () => {
    render(<ModalDialog open onClose={() => {}}><ModalDialogHeader title="Filters" closeLabel="Close" /></ModalDialog>);
    const title = await screen.findByRole('heading', { name: 'Filters' });
    expect(title).toHaveAttribute('autofocus');
    expect(title).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('button', { name: 'Close' })).not.toHaveAttribute('autofocus');
  });

  it('should take another heading level', async () => {
    render(<ModalDialog open onClose={() => {}}><ModalDialogHeader title="Filters" level={3} closeLabel="Close" /></ModalDialog>);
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
    render(<ModalDialogHeader title="Settings" closeLabel="Close" />);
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
        <ModalDialogHeader title="Settings" />
        {/* @ts-expect-error: each part sets its own padding */}
        <ModalDialogBody padding="sm">Body</ModalDialogBody>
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
