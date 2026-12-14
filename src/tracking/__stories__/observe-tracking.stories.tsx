import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../base/button';
import { Link } from '../../base/link';
import { Stack } from '../../base/stack';
import { Text } from '../../base/text';
import { Card } from '../../compositions/card';
import { ClickableText } from '../../compositions/clickable-text';
import { observeTracking, type TrackEvent } from '../observe-tracking';

const TrackedPage = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [events, setEvents] = useState<TrackEvent[]>([]);
  useEffect(() => {
    if (!ref.current) return;
    return observeTracking(ref.current, (event) => setEvents((previous) => [...previous, event]));
  }, []);
  return (
    <div className="grid max-w-xl gap-6">
      <div ref={ref} className="grid justify-items-start gap-6">
        <Button trackingId="plan.upgrade" data-track-plan="pro">Upgrade</Button>
        <Link href="#pricing" trackingId="nav.pricing">See pricing</Link>
        {/* Ignores the pointer, so clicking it adds nothing to the list */}
        <Link href="#billing" trackingId="nav.billing" aria-disabled>Billing (disabled)</Link>
        {/* The text inside has no tracking id, so a click on it counts as a click on the card */}
        <Card title="Pro plan" trackingId="plan.card">
          <ClickableText>Compare plans</ClickableText>
        </Card>
        <form data-track-id="signup.form" onSubmit={(event) => event.preventDefault()}>
          <Stack direction="row" align="center">
            <input
              aria-label="Email"
              data-track-id="signup.email"
              className="rounded-md border border-border px-3 py-2"
            />
            <Button type="submit" trackingId="signup.submit">Sign up</Button>
          </Stack>
        </form>
      </div>
      <Stack gap="xs">
        <Text weight="medium">Events</Text>
        {events.length === 0 && <Text size="caption" color="secondary">Click something above</Text>}
        <ol aria-label="Events" className="font-mono text-sm">
          {events.map((event, index) => (
            <li key={index}>{JSON.stringify(event)}</li>
          ))}
        </ol>
      </Stack>
    </div>
  );
};

const meta = {
  title: 'Tracking/observeTracking',
  component: TrackedPage,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof TrackedPage>;

export default meta;
type Story = StoryObj<typeof meta>;

// Each tracked event is listed under the page, as an analytics tool would receive it
export const Events: Story = {};
