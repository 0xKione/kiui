import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Button } from '../../../base/button';
import { ButtonGroup } from '../../button-group';
import { Card, type CardLevel, type CardPadding } from '../Card';

const paddings: CardPadding[] = ['none', 'sm', 'md', 'lg'];
const levels: CardLevel[] = [1, 2, 3, 4, 5, 6];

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

  it('should render its title as a level 3 heading by default', async () => {
    render(<Card title="Pro" />);
    expect(await screen.findByRole('heading', { level: 3, name: 'Pro' })).toBeInTheDocument();
  });

  it.each(levels)('should render its title as a level %i heading', async (level) => {
    render(<Card title="Pro" level={level} />);
    expect(await screen.findByRole('heading', { level, name: 'Pro' })).toBeInTheDocument();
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

  it('should render a 0 inside its parts', async () => {
    render(<Card title={0} testId="plan">{0}</Card>);
    expect(await screen.findByTestId('plan__title')).toHaveTextContent('0');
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

  it.each(paddings)('should render the %s padding', async (padding) => {
    render(<Card padding={padding} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  // The two snapshots differ only in their element
  it.each([2, 5] as const)('should give a level %i title the same look', async (level) => {
    render(<Card title="Pro" level={level} />);
    expect(await screen.findByRole('heading', { level })).toMatchSnapshot();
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
