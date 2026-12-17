import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { itAnnouncesWhenTracked } from '../../../../test-utils/tracking-contract';
import { CopyButton } from '../CopyButton';

/** Replaces the clipboard that userEvent.setup() puts on navigator, until the test ends */
const setClipboard = (clipboard: Partial<Clipboard> | undefined) =>
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, 'clipboard');
});

itAnnouncesWhenTracked('CopyButton', CopyButton, {
  props: { value: 'pnpm build', copiedLabel: 'Copied', children: 'Copy' },
  action: 'click',
  handler: 'onClick',
  act: (user, el) => user.click(el),
});

describe('CopyButton', () => {
  it('should copy its value, show and announce the copied label, then change back', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    render(<CopyButton value="pnpm build" copiedLabel="Copied" testId="x">Copy</CopyButton>);
    const button = await screen.findByRole('button', { name: 'Copy' });
    const status = await screen.findByTestId('x__status');
    expect(status).toBeEmptyDOMElement();
    await user.click(button);
    expect(await navigator.clipboard.readText()).toBe('pnpm build');
    expect(button).toHaveAccessibleName('Copied');
    expect(status).toHaveTextContent('Copied');
    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    expect(button).toHaveAccessibleName('Copy');
    expect(status).toBeEmptyDOMElement();
  });

  it('should change its message when copied again while it shows, so it is read again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    render(<CopyButton value="pnpm build" copiedLabel="Copied" testId="x">Copy</CopyButton>);
    const status = await screen.findByTestId('x__status');
    await user.click(await screen.findByRole('button', { name: 'Copy' }));
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    const first = status.textContent;
    await user.click(await screen.findByRole('button', { name: 'Copied' }));
    expect(status).toHaveTextContent('Copied');
    expect(status.textContent).not.toBe(first);
    // It shows for two seconds from the second copy
    await act(async () => {
      vi.advanceTimersByTime(1500);
    });
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it('should keep the name of an icon-only button, and still announce', async () => {
    const user = userEvent.setup();
    render(<CopyButton value="pnpm build" copiedLabel="Copied" aria-label="Copy command" testId="x" />);
    const button = await screen.findByRole('button', { name: 'Copy command' });
    await user.click(button);
    expect(await screen.findByTestId('x__status')).toHaveTextContent('Copied');
    expect(button).toHaveAccessibleName('Copy command');
  });

  it.each([
    ['refuses', { writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) }],
    ['has no clipboard', undefined],
  ])('should call onCopyError, and never say copied, when the browser %s', async (_, clipboard) => {
    const user = userEvent.setup();
    setClipboard(clipboard);
    const onCopyError = vi.fn<(error: unknown) => void>();
    render(<CopyButton value="pnpm build" copiedLabel="Copied" onCopyError={onCopyError} testId="x">Copy</CopyButton>);
    await user.click(await screen.findByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(onCopyError).toHaveBeenCalledOnce());
    expect(await screen.findByRole('button', { name: 'Copy' })).toBeInTheDocument();
    expect(await screen.findByTestId('x__status')).toBeEmptyDOMElement();
  });

  it('should report the error like an uncaught one without onCopyError', async () => {
    const user = userEvent.setup();
    setClipboard(undefined);
    const reportError = vi.spyOn(window, 'reportError').mockImplementation(() => {});
    render(<CopyButton value="pnpm build" copiedLabel="Copied">Copy</CopyButton>);
    await user.click(await screen.findByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(reportError).toHaveBeenCalledOnce());
  });

  it("should run the caller's onClick", async () => {
    const onClick = vi.fn<() => void>();
    const user = userEvent.setup();
    render(<CopyButton value="pnpm build" copiedLabel="Copied" onClick={onClick}>Copy</CopyButton>);
    await user.click(await screen.findByRole('button', { name: 'Copy' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('should stop its timer when it unmounts', async () => {
    const user = userEvent.setup();
    const clearTimeout = vi.spyOn(window, 'clearTimeout');
    const { unmount } = render(<CopyButton value="pnpm build" copiedLabel="Copied">Copy</CopyButton>);
    await user.click(await screen.findByRole('button', { name: 'Copy' }));
    await screen.findByRole('button', { name: 'Copied' });
    clearTimeout.mockClear();
    unmount();
    expect(clearTimeout).toHaveBeenCalledOnce();
  });

  it('should reject an icon-only button without a name, and the native value', () => {
    // @ts-expect-error: without children it needs an aria-label
    const unnamed = <CopyButton value="pnpm build" copiedLabel="Copied" />;
    // @ts-expect-error: value is the text to copy, not a number
    const numeric = <CopyButton value={2} copiedLabel="Copied">Copy</CopyButton>;
    expect([unnamed, numeric]).toHaveLength(2);
  });

  it('should render the button and its status', async () => {
    const { container } = render(
      <CopyButton value="pnpm build" copiedLabel="Copied" variant="ghost" size="sm" testId="x">Copy</CopyButton>,
    );
    await screen.findByTestId('x');
    expect(container).toMatchSnapshot();
  });

  it('should have no axe violations', async () => {
    const { container } = render(<CopyButton value="pnpm build" copiedLabel="Copied">Copy</CopyButton>);
    await screen.findByRole('button', { name: 'Copy' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
