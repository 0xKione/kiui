import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Text, type TextLevel, type TextSize, type TextColor, type TextFamily, type TextWeight } from '../Text';

const sizes: TextSize[] = ['caption', 'body', 'subtitle', 'title', 'headline', 'display'];
const colors: TextColor[] = [
  'default', 'primary', 'secondary', 'tertiary', 'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'link',
  'confirm', 'warning', 'danger',
];
const families: TextFamily[] = ['sans', 'mono'];
const weights: TextWeight[] = ['normal', 'medium', 'semibold', 'bold'];
const levels: TextLevel[] = [1, 2, 3, 4, 5, 6];

itHonorsTheBaseContract('Text', Text, 'p', { role: 'note', children: 'Copy' });
itHonorsTheBaseContract('Text with a level', Text, 'h2', { level: 2, children: 'Billing' });

describe('Text', () => {
  it.each(sizes)('should render the %s size', async (size) => {
    render(<Text size={size} testId="x">Copy</Text>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(colors)('should render the %s color', async (color) => {
    render(<Text color={color} testId="x">Copy</Text>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(families)('should render the %s family', async (family) => {
    render(<Text family={family} testId="x">Copy</Text>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(weights)('should let the %s weight replace the weight of its size', async (weight) => {
    render(<Text size="title" weight={weight} testId="x">Copy</Text>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(levels)('should render a level %i heading at its default size', async (level) => {
    render(<Text level={level}>Billing</Text>);
    expect(await screen.findByRole('heading', { level, name: 'Billing' })).toMatchSnapshot();
  });

  it('should let size and weight override the defaults of a level', async () => {
    render(<Text level={6} size="title" weight="normal">Billing</Text>);
    expect(await screen.findByRole('heading', { level: 6 })).toMatchSnapshot();
  });

  it('should render the child element with its classes, IDs and ref when asChild is set', async () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Text asChild size="caption" testId="x" trackingId="a.b" ref={ref}>
        <span>Copy</span>
      </Text>,
    );
    const el = await screen.findByTestId('x');
    expect(ref.current).toBe(el);
    expect(el).toMatchSnapshot();
  });

  it('should reject level together with asChild', async () => {
    render(
      // @ts-expect-error: with asChild, the child is the element
      <Text level={2} asChild testId="x">
        <span>Copy</span>
      </Text>,
    );
    expect(await screen.findByTestId('x')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).toBeNull();
  });
});
