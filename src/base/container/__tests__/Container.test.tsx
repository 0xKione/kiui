import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Container, type ContainerSize } from '../Container';

const sizes: ContainerSize[] = ['sm', 'md', 'lg', 'xl', 'full'];

itHonorsTheBaseContract('Container', Container, 'div', { role: 'group' });

describe('Container', () => {
  it.each(sizes)('should render the %s size', async (size) => {
    render(<Container size={size} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });
});
