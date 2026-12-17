import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Stack, type StackAlign, type StackDirection, type StackGap, type StackPadding } from '../Stack';

const directions: StackDirection[] = ['column', 'row'];
const gaps: StackGap[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];
const aligns: StackAlign[] = ['start', 'center', 'end', 'stretch', 'baseline'];
const paddings: StackPadding[] = ['none', 'sm', 'md', 'lg', 'xl', '2xl'];

itHonorsTheBaseContract('Stack', Stack, 'div', { role: 'group' });

describe('Stack', () => {
  it.each(directions)('should render the %s direction', async (direction) => {
    render(<Stack direction={direction} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(gaps)('should render the %s gap', async (gap) => {
    render(<Stack gap={gap} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should wrap', async () => {
    render(<Stack direction="row" wrap testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(aligns)('should render the %s alignment', async (align) => {
    render(<Stack align={align} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(paddings)('should render the %s padding', async (padding) => {
    render(<Stack padding={padding} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });
});
