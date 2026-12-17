import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Box, type BoxPadding } from '../Box';

const paddings: BoxPadding[] = ['none', 'sm', 'md', 'lg', 'xl', '2xl'];

itHonorsTheBaseContract('Box', Box, 'div', { role: 'group' });

describe('Box', () => {
  it.each(paddings)('should render the %s padding', async (padding) => {
    render(<Box padding={padding} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });
});
