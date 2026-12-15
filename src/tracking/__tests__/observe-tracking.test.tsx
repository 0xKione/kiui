import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../../base/button';
import { Form } from '../../base/form';
import { Icon } from '../../base/icon';
import { Input } from '../../base/input';
import { Link } from '../../base/link';
import { Text } from '../../base/text';
import { Card } from '../../compositions/card';
import { FormCheckbox } from '../../compositions/form-checkbox';
import { TRACK_EVENT } from '../../core';
import { announce, observeTracking, type TrackEvent } from '../observe-tracking';

let stop: (() => void) | undefined;

const observe = (root: Document | HTMLElement = document) => {
  const send = vi.fn<(event: TrackEvent) => void>();
  stop = observeTracking(root, send);
  return send;
};
const reported = (send: ReturnType<typeof observe>) => send.mock.calls.map(([event]) => `${event.id} ${event.action}`);

afterEach(() => {
  stop?.();
  stop = undefined;
});

describe('observeTracking', () => {
  it("should report a click on a child as the Button's, and not as the Card's around it", async () => {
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

  it("should report a field's change once it loses focus, and the form's submit, without the value", async () => {
    const send = observe();
    const user = userEvent.setup();
    render(
      <Form aria-label="Sign up" trackingId="signup.form" onSubmit={(event) => event.preventDefault()}>
        <Input aria-label="Email" trackingId="signup.email" />
        <Button type="submit" trackingId="signup.submit">Sign up</Button>
      </Form>,
    );
    await user.type(await screen.findByRole('textbox', { name: 'Email' }), 'secret@example.com');
    expect(send).not.toHaveBeenCalled();
    await user.click(await screen.findByRole('button', { name: 'Sign up' }));
    expect(send.mock.calls.map(([event]) => event)).toEqual([
      { id: 'signup.email', action: 'change', element: 'input', props: {}, href: undefined },
      { id: 'signup.submit', action: 'click', element: 'button', props: {}, href: undefined },
      { id: 'signup.form', action: 'submit', element: 'form', props: {}, href: undefined },
    ]);
  });

  it('should report one change for a checkbox ticked through its label, inside a tracked Card and form', async () => {
    const send = observe();
    render(
      <Card trackingId="settings.card">
        <Form aria-label="Settings" trackingId="settings.form">
          <FormCheckbox label="Send me news" trackingId="settings.news" />
        </Form>
      </Card>,
    );
    await userEvent.click(await screen.findByText('Send me news'));
    expect(reported(send)).toEqual(['settings.news change']);
  });

  it('should report nothing for containers, untracked components or raw HTML', async () => {
    const send = observe();
    render(
      <Card title="Pro" trackingId="plan.card">
        <Text>Ten seats</Text>
        <Button>Upgrade</Button>
        <a href="#raw" data-track-id="raw.link">Raw link</a>
      </Card>,
    );
    await userEvent.click(await screen.findByText('Ten seats'));
    await userEvent.click(await screen.findByRole('button', { name: 'Upgrade' }));
    await userEvent.click(await screen.findByRole('link', { name: 'Raw link' }));
    expect(send).not.toHaveBeenCalled();
  });

  it("should report an app's own element and action through announce", async () => {
    const send = observe();
    render(
      <>
        <div role="button" tabIndex={0} data-track-id="menu.account" data-track-plan="pro" data-testid="menu">Menu</div>
        <div data-testid="untracked">Untracked</div>
      </>,
    );
    announce(await screen.findByTestId('menu'), 'open');
    announce(await screen.findByTestId('untracked'), 'open');
    expect(send).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith({
      id: 'menu.account', action: 'open', element: 'div', props: { plan: 'pro' }, href: undefined,
    });
  });

  it('should ignore announcements outside root', async () => {
    render(
      <>
        <div data-testid="root"><Button trackingId="inside">Inside</Button></div>
        <Button trackingId="outside">Outside</Button>
      </>,
    );
    const send = observe(await screen.findByTestId('root'));
    await userEvent.click(await screen.findByRole('button', { name: 'Outside' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Inside' }));
    expect(reported(send)).toEqual(['inside click']);
  });

  it('should hear a portal into a container inside root, and not one to body', async () => {
    const Page = () => {
      const [layer, setLayer] = useState<HTMLDivElement | null>(null);
      return (
        <div data-testid="root">
          <div ref={setLayer} />
          {layer && createPortal(<Button trackingId="in-layer">In the layer</Button>, layer)}
          {createPortal(<Button trackingId="in-body">In body</Button>, document.body)}
        </div>
      );
    };
    render(<Page />);
    const send = observe(await screen.findByTestId('root'));
    await userEvent.click(await screen.findByRole('button', { name: 'In body' }));
    await userEvent.click(await screen.findByRole('button', { name: 'In the layer' }));
    expect(reported(send)).toEqual(['in-layer click']);
  });

  it('should report a tracked Button inside an open shadow root, as itself', async () => {
    const send = observe();
    const host = document.createElement('div');
    const mount = document.createElement('div');
    document.body.append(host);
    host.attachShadow({ mode: 'open' }).append(mount);
    render(<Button trackingId="widget.buy" data-track-plan="pro">Buy</Button>, { container: mount });
    await userEvent.click(await within(mount).findByRole('button', { name: 'Buy' }));
    expect(send).toHaveBeenCalledWith({
      id: 'widget.buy', action: 'click', element: 'button', props: { plan: 'pro' }, href: undefined,
    });
    host.remove();
  });

  it('should ignore events dispatched on document', () => {
    const send = observe();
    // jsdom reports an error thrown in a listener on window, rather than to dispatchEvent's caller
    const onError = vi.fn<(event: ErrorEvent) => void>();
    window.addEventListener('error', onError);
    document.dispatchEvent(new CustomEvent(TRACK_EVENT, { detail: 'click' }));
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
