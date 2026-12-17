import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Grid, type GridColumns, type GridGap, type GridMinChildWidth } from '../Grid';

const columns: GridColumns[] = [1, 2, 3, 4, 5, 6, 12];
const widths: GridMinChildWidth[] = ['3xs', '2xs', 'xs', 'sm', 'md', 'lg'];
const gaps: GridGap[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];

itHonorsTheBaseContract('Grid', Grid, 'div', { role: 'group' });

describe('Grid', () => {
  it.each(columns)('should render %s columns', async (count) => {
    render(<Grid columns={count} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(widths)('should fit columns at least %s wide', async (minChildWidth) => {
    render(<Grid minChildWidth={minChildWidth} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(gaps)('should render the %s gap', async (gap) => {
    render(<Grid gap={gap} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject columns and minChildWidth together', async () => {
    // @ts-expect-error: they both set the columns
    render(<Grid columns={2} minChildWidth="xs" testId="x" />);
    expect(await screen.findByTestId('x')).toBeInTheDocument();
  });
});
