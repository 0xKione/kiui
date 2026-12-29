import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Button } from '../../../base/button';
import { ButtonGroup } from '../../button-group';
import { Card, type CardPadding } from '../Card';

const paddings: CardPadding[] = ['none', 'sm', 'md', 'lg'];

itHonorsTheBaseContract('Card', Card, 'div', { role: 'group' });

describe('Card', () => {
  it('should derive an ID for each part from its testId', async () => {
    render(<Card title="Pro" description="Billed monthly" testId="plan">Ten seats</Card>);
    const card = within(await screen.findByTestId('plan'));
    const header = within(await card.findByTestId('plan__header'));
    expect(await header.findByTestId('plan__title')).toHaveTextContent('Pro');
    expect(await header.findByTestId('plan__description')).toHaveTextContent('Billed monthly');
    expect(await card.findByTestId('plan__body')).toHaveTextContent('Ten seats');
  });

  it('should render no data-testid without a testId', async () => {
    const { container } = render(<Card title="Pro" description="Billed monthly">Ten seats</Card>);
    await screen.findByText('Ten seats');
    expect(container.querySelector('[data-testid]')).toBeNull();
  });

  it('should render its title as a level 3 heading', async () => {
    render(<Card title="Pro" />);
    expect(await screen.findByRole('heading', { level: 3, name: 'Pro' })).toMatchSnapshot();
  });

  it('should take a title that is more than text', async () => {
    render(<Card title={<>Lead engineer · <em>Acme</em></>} testId="x" />);
    const heading = await screen.findByRole('heading', { level: 3, name: 'Lead engineer · Acme' });
    expect(await within(heading).findByText('Acme')).toBeInTheDocument();
  });

  it.each([['empty', ''], ['false', false], ['only false and null', [false, null]]])('should leave out a title that is %s', async (_, title) => {
    render(<Card title={title} testId="x">Body</Card>);
    await screen.findByTestId('x__body');
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('should reject level', async () => {
    // @ts-expect-error: every card title is a level 3 heading
    render(<Card title="Pro" level={2} />);
    expect(await screen.findByRole('heading', { level: 3, name: 'Pro' })).toBeInTheDocument();
  });

  it('should render only the body when there is no title or description', async () => {
    render(<Card testId="plan">Ten seats</Card>);
    expect(await screen.findByTestId('plan__body')).toBeInTheDocument();
    expect(screen.queryByTestId('plan__header')).toBeNull();
  });

  it('should leave out the description and body when only a title is passed', async () => {
    render(<Card title="Pro" testId="plan" />);
    expect(await screen.findByTestId('plan__title')).toBeInTheDocument();
    expect(screen.queryByTestId('plan__description')).toBeNull();
    expect(screen.queryByTestId('plan__body')).toBeNull();
  });

  it('should leave out the title when only a description is passed', async () => {
    render(<Card description="Billed monthly" testId="plan" />);
    expect(await screen.findByTestId('plan__description')).toBeInTheDocument();
    expect(screen.queryByTestId('plan__title')).toBeNull();
  });

  it('should render a 0 inside its body', async () => {
    render(<Card testId="plan">{0}</Card>);
    expect(await screen.findByTestId('plan__body')).toHaveTextContent('0');
  });

  it('should leave out the body when its children are all false or null', async () => {
    render(
      <Card title="Pro" testId="plan">
        {false}
        {null}
      </Card>,
    );
    expect(await screen.findByTestId('plan')).toBeInTheDocument();
    expect(screen.queryByTestId('plan__body')).toBeNull();
  });

  it('should not set the HTML title attribute', async () => {
    render(<Card title="Pro" testId="plan" />);
    expect(await screen.findByTestId('plan')).not.toHaveAttribute('title');
  });

  it('should put trackingId on the card and not on its parts', async () => {
    render(<Card title="Pro" description="Billed monthly" testId="plan" trackingId="plan.card">Ten seats</Card>);
    const card = await screen.findByTestId('plan');
    expect(card).toHaveAttribute('data-track-id', 'plan.card');
    expect(card.querySelector('[data-track-id]')).toBeNull();
  });

  it('should make the title a link that opens in a new tab with href', async () => {
    render(<Card title="Lake map" href="https://example.com/lake" newTabLabel="Opens in a new tab" testId="x" />);
    const heading = await screen.findByRole('heading', { level: 3, name: 'Lake map Opens in a new tab' });
    const link = await within(heading).findByRole('link', { name: 'Lake map Opens in a new tab' });
    expect(link).toHaveAttribute('href', 'https://example.com/lake');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toBe(await screen.findByTestId('x__link'));
  });

  it('should render a linked title', async () => {
    render(<Card title="Lake map" href="https://example.com/lake" newTabLabel="Opens in a new tab" testId="x" />);
    expect(await screen.findByTestId('x__title')).toMatchSnapshot();
  });

  it('should not render a link without href', async () => {
    render(<Card title="Lake map" />);
    await screen.findByRole('heading', { name: 'Lake map' });
    expect(screen.queryByRole('link')).toBeNull();
  });

  it.each([1, 2, 4, 5, 6] as const)('should render its title as a level %i heading', async (level) => {
    render(<Card title="Pro" titleLevel={level} />);
    expect(await screen.findByRole('heading', { level, name: 'Pro' })).toBeInTheDocument();
  });

  it('should render meta beside the title', async () => {
    render(<Card title="Lake map" meta="March 2026" description="Survey data" testId="x" />);
    const header = within(await screen.findByTestId('x__header'));
    expect(await header.findByTestId('x__meta')).toHaveTextContent('March 2026');
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should render meta without a title', async () => {
    render(<Card meta="March 2026" testId="x" />);
    expect(await screen.findByTestId('x__meta')).toHaveTextContent('March 2026');
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('should render media first, outside the padding', async () => {
    render(
      <Card media={<img src="/lake.jpg" alt="The lake at dawn" />} title="Lake map" testId="x">Body</Card>,
    );
    const card = await screen.findByTestId('x');
    const media = await screen.findByTestId('x__media');
    expect(card.firstElementChild).toBe(media);
    expect(await within(media).findByRole('img', { name: 'The lake at dawn' })).toBeInTheDocument();
    expect(card).toMatchSnapshot();
  });

  it('should put trackingId and extra props on the card when it has media', async () => {
    render(<Card media={<img src="/lake.jpg" alt="" />} testId="x" trackingId="lake" aria-label="Lake" role="group" />);
    const card = await screen.findByRole('group', { name: 'Lake' });
    expect(card).toBe(await screen.findByTestId('x'));
    expect(card).toHaveAttribute('data-track-id', 'lake');
  });

  it.each([null, false, ''])('should leave out media when it is %o', async (media) => {
    render(<Card media={media} testId="x">Body</Card>);
    await screen.findByTestId('x__body');
    expect(screen.queryByTestId('x__media')).toBeNull();
  });

  it.each(paddings)('should render the %s padding', async (padding) => {
    render(<Card padding={padding} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should have no axe violations with media, a linked title and meta', async () => {
    const { container } = render(
      <Card
        media={<img src="/lake.jpg" alt="The lake at dawn" />}
        title="Lake map"
        href="https://example.com/lake"
        newTabLabel="Opens in a new tab"
        meta="March 2026"
      >
        Survey data
      </Card>,
    );
    await screen.findByRole('link', { name: 'Lake map Opens in a new tab' });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('should have no axe violations with a title, description and buttons', async () => {
    const { container } = render(
      <Card title="Pro" description="Billed monthly">
        <ButtonGroup aria-label="Plan actions">
          <Button variant="outline">Cancel</Button>
          <Button>Upgrade</Button>
        </ButtonGroup>
      </Card>,
    );
    await screen.findByRole('group', { name: 'Plan actions' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
