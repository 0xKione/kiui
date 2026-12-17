import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Button } from '../../../base/button';
import { Dialog } from '../../../base/dialog';
import { DialogHeader } from '../DialogHeader';

const onClose = vi.fn<() => void>();

const Settings = () => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Dialog
        aria-labelledby="settings-title"
        open={open}
        onClose={() => {
          onClose();
          setOpen(false);
        }}
      >
        <DialogHeader id="settings-title" closeLabel="Close settings" testId="x">Settings</DialogHeader>
      </Dialog>
    </>
  );
};

describe('DialogHeader', () => {
  it('should name the Dialog with its heading', async () => {
    render(<Settings />);
    const dialog = await screen.findByRole('dialog', { name: 'Settings' });
    expect(await screen.findByRole('heading', { level: 2, name: 'Settings' })).toHaveAttribute('id', 'settings-title');
    expect(dialog).toBeInTheDocument();
  });

  it('should close the dialog it is in, and call onClose once', async () => {
    render(<Settings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Close settings' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('should take another heading level', async () => {
    render(<DialogHeader level={3} closeLabel="Close">Filters</DialogHeader>);
    expect(await screen.findByRole('heading', { level: 3, name: 'Filters' })).toBeInTheDocument();
  });

  it('should derive an ID for each part from its testId', async () => {
    render(<DialogHeader closeLabel="Close" testId="x">Settings</DialogHeader>);
    expect(await screen.findByTestId('x__title')).toHaveTextContent('Settings');
    expect(await screen.findByTestId('x__close')).toBe(await screen.findByRole('button', { name: 'Close' }));
  });

  it('should render its parts', async () => {
    render(<DialogHeader closeLabel="Close" className="custom" testId="x">Settings</DialogHeader>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject a missing closeLabel', async () => {
    // @ts-expect-error: the close button needs a name
    render(<DialogHeader>Settings</DialogHeader>);
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument();
  });

  it('should have no axe violations in a Dialog', async () => {
    const { container } = render(<Settings />);
    await screen.findByRole('dialog', { name: 'Settings' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
