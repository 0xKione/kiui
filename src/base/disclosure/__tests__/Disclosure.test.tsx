import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { itAnnouncesWhenTracked } from '../../../../test-utils/tracking-contract';
import { observeTracking } from '../../../tracking/observe-tracking';
import { Disclosure, DisclosureSummary } from '../Disclosure';

const summary = <DisclosureSummary>More</DisclosureSummary>;

const InDetails = ({ children }: { children: React.ReactNode }) => <details>{children}</details>;

/** Long enough for a late toggle event to arrive */
const settle = () => new Promise((resolve) => { setTimeout(resolve, 20); });

itHonorsTheBaseContract('Disclosure', Disclosure, 'details', { children: summary });
itHonorsTheBaseContract('DisclosureSummary', DisclosureSummary, 'summary', { children: 'More' }, InDetails);

itAnnouncesWhenTracked('Disclosure', Disclosure, {
  props: { children: summary },
  action: 'open',
  handler: 'onToggle',
  act: async (user) => {
    await user.click(await screen.findByText('More'));
    await settle();
  },
});

describe('Disclosure', () => {
  const send = vi.fn<(id: string) => void>();
  let stop = () => {};
  beforeEach(() => {
    send.mockClear();
    stop = observeTracking(document, (event) => send(`${event.id} ${event.action}`));
  });
  afterEach(() => stop());

  it('should open and close from its summary', async () => {
    render(<Disclosure testId="x">{summary}Details</Disclosure>);
    const summaryEl = await screen.findByText('More');
    await userEvent.click(summaryEl);
    expect(await screen.findByTestId('x')).toHaveAttribute('open');
    await userEvent.click(summaryEl);
    expect(await screen.findByTestId('x')).not.toHaveAttribute('open');
  });

  it('should report nothing when it starts open or closes, and report the next time it opens', async () => {
    render(<Disclosure open trackingId="faq" testId="x">{summary}Details</Disclosure>);
    const el = await screen.findByTestId('x');
    // Browsers send this one for a details that starts open
    el.dispatchEvent(new Event('toggle'));
    await settle();
    await userEvent.click(await screen.findByText('More'));
    await settle();
    expect(send).not.toHaveBeenCalled();
    await userEvent.click(await screen.findByText('More'));
    await settle();
    expect(send.mock.calls).toEqual([['faq open']]);
  });

  it('should report only itself when a Disclosure inside it opens', async () => {
    render(
      <Disclosure open trackingId="outer">
        {summary}
        <Disclosure trackingId="inner"><DisclosureSummary>Inner</DisclosureSummary>Details</Disclosure>
      </Disclosure>,
    );
    await userEvent.click(await screen.findByText('More'));
    await settle();
    await userEvent.click(await screen.findByText('Inner'));
    await settle();
    expect(send.mock.calls).toEqual([['inner open']]);
  });
});
