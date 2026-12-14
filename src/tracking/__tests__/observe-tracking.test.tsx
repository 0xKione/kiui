import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../../base/button';
import { Icon } from '../../base/icon';
import { Link } from '../../base/link';
import { Card } from '../../compositions/card';
import { observeTracking, type TrackEvent } from '../observe-tracking';

let stop: (() => void) | undefined;

const observe = (root: Document | HTMLElement = document) => {
  const send = vi.fn<(event: TrackEvent) => void>();
  stop = observeTracking(root, send);
  return send;
};

afterEach(() => {
  stop?.();
  stop = undefined;
});

describe('observeTracking', () => {
  it('should report the nearest tracked ancestor', async () => {
    const send = observe();
    render(
      <Card trackingId="plan.card">
        <Button trackingId="plan.upgrade"><Icon type="check" testId="icon" /> Upgrade</Button>
      </Card>,
    );
    await userEvent.click(await screen.findByTestId('icon'));
    expect(send).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith({
      id: 'plan.upgrade', action: 'click', element: 'button', props: {}, href: undefined,
    });
  });

  it('should collect data-track-* attributes as props', async () => {
    const send = observe();
    render(
      <Button
        trackingId="plan.upgrade"
        data-track-plan="pro"
        data-track-billing-period="year"
        data-trackable="no"
        data-tracking-source="no"
      >
        Upgrade
      </Button>,
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Upgrade' }));
    expect(send.mock.lastCall?.[0].props).toEqual({ plan: 'pro', billingPeriod: 'year' });
  });

  it('should stop reporting after cleanup', async () => {
    const send = observe();
    render(<Button trackingId="plan.upgrade">Upgrade</Button>);
    stop?.();
    await userEvent.click(await screen.findByRole('button', { name: 'Upgrade' }));
    expect(send).not.toHaveBeenCalled();
  });

  it('should report href for links only', async () => {
    const send = observe();
    render(
      <>
        <Link href="#pricing" trackingId="nav.pricing">Pricing</Link>
        <Button trackingId="plan.upgrade">Upgrade</Button>
      </>,
    );
    await userEvent.click(await screen.findByRole('link', { name: 'Pricing' }));
    expect(send.mock.lastCall?.[0]).toMatchObject({ element: 'a', href: '#pricing' });
    await userEvent.click(await screen.findByRole('button', { name: 'Upgrade' }));
    expect(send.mock.lastCall?.[0].href).toBeUndefined();
  });

  it("should report change and submit without the input's value", async () => {
    const send = observe();
    render(
      <form aria-label="Sign up" data-track-id="signup.form" onSubmit={(event) => event.preventDefault()}>
        <input aria-label="Email" data-track-id="signup.email" />
      </form>,
    );
    const input = await screen.findByRole('textbox', { name: 'Email' });
    fireEvent.change(input, { target: { value: 'secret@example.com' } });
    fireEvent.submit(await screen.findByRole('form', { name: 'Sign up' }));
    expect(send.mock.calls.map(([event]) => event)).toEqual([
      { id: 'signup.email', action: 'change', element: 'input', props: {} },
      { id: 'signup.form', action: 'submit', element: 'form', props: {} },
    ]);
  });

  it('should ignore untracked elements', async () => {
    const send = observe();
    render(<Button>Upgrade</Button>);
    await userEvent.click(await screen.findByRole('button', { name: 'Upgrade' }));
    expect(send).not.toHaveBeenCalled();
  });

  it('should ignore tracked ancestors outside root', async () => {
    render(
      <Card trackingId="plan.card">
        <div data-testid="root"><Button>Upgrade</Button></div>
      </Card>,
    );
    const send = observe(await screen.findByTestId('root'));
    await userEvent.click(await screen.findByRole('button', { name: 'Upgrade' }));
    expect(send).not.toHaveBeenCalled();
  });

  it('should ignore events dispatched on document', () => {
    const send = observe();
    // jsdom reports an error thrown in a listener on window, rather than to dispatchEvent's caller
    const onError = vi.fn<(event: ErrorEvent) => void>();
    window.addEventListener('error', onError);
    document.dispatchEvent(new Event('change'));
    window.removeEventListener('error', onError);
    expect(onError).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it('should still report when a handler stops propagation', async () => {
    const send = observe();
    render(<Button trackingId="plan.upgrade" onClick={(event) => event.stopPropagation()}>Upgrade</Button>);
    await userEvent.click(await screen.findByRole('button', { name: 'Upgrade' }));
    expect(send).toHaveBeenCalledOnce();
  });
});
