import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Icon } from '../../icon';
import { Tag, type TagColor, type TagSize } from '../Tag';

const colors: TagColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const sizes: TagSize[] = ['sm', 'md', 'lg'];

itHonorsTheBaseContract('Tag', Tag, 'span', { role: 'note', children: 'React' });

describe('Tag', () => {
  it('should be brand-primary and md by default', async () => {
    render(<Tag testId="x">React</Tag>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(colors)('should render in %s', async (color) => {
    render(<Tag color={color} testId="x">React</Tag>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(sizes)('should render the %s size', async (size) => {
    render(<Tag size={size} testId="x">React</Tag>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should have no axe violations with an icon and text', async () => {
    const { container } = render(
      <Tag color="confirm">
        <Icon type="check" /> Active
      </Tag>,
    );
    await screen.findByText('Active');
    expect(await axe(container)).toHaveNoViolations();
  });
});
