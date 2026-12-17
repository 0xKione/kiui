import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Meter, type MeterColor, type MeterSize } from '../Meter';

const colors: MeterColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const sizes: MeterSize[] = ['sm', 'md', 'lg'];

itHonorsTheBaseContract('Meter', Meter, 'div', { value: 0.5 });

describe('Meter', () => {
  it('should report its value between 0 and 1 by default', async () => {
    render(<Meter aria-label="React" value={0.8} />);
    const meter = await screen.findByRole('meter', { name: 'React' });
    expect(meter).toHaveAttribute('aria-valuenow', '0.8');
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(meter).toHaveAttribute('aria-valuemax', '1');
  });

  it.each([
    [4, '4'],
    [9, '5'],
    [-2, '0'],
  ])('should report %s out of 5 as %s', async (value, expected) => {
    render(<Meter aria-label="React" value={value} max={5} />);
    expect(await screen.findByRole('meter')).toHaveAttribute('aria-valuenow', expected);
  });

  it("should keep a caller's style", async () => {
    render(<Meter aria-label="React" value={1} max={4} style={{ maxWidth: 200 }} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should be empty when max is 0', async () => {
    render(<Meter aria-label="React" value={0} max={0} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should render steps', async () => {
    render(<Meter aria-label="React" value={3} max={5} steps={5} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(colors)('should render in %s', async (color) => {
    render(<Meter aria-label="React" value={0.5} color={color} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(sizes)('should render the %s size', async (size) => {
    render(<Meter aria-label="React" value={0.5} size={size} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should be named by its label, with the IDs on the bar', async () => {
    render(<Meter label="TypeScript" value={0.8} testId="x" trackingId="ts" />);
    const bar = await screen.findByRole('meter', { name: 'TypeScript' });
    expect(bar).toBe(await screen.findByTestId('x'));
    expect(bar).toHaveAttribute('data-track-id', 'ts');
    expect(await screen.findByTestId('x__label')).toHaveTextContent('TypeScript');
  });

  it('should render its label above the bar', async () => {
    const { container } = render(<Meter label="TypeScript" value={0.8} id="ts" />);
    await screen.findByRole('meter', { name: 'TypeScript' });
    expect(container.firstChild).toMatchSnapshot();
  });

  it("should let a caller's aria-label win over its label", async () => {
    render(<Meter label="TS" aria-label="TypeScript skill" value={0.8} />);
    expect(await screen.findByRole('meter', { name: 'TypeScript skill' })).toBeInTheDocument();
  });

  it.each([null, false, ''])('should render the bar alone when label is %o', async (label) => {
    const { container } = render(<Meter label={label} value={0.8} aria-label="TypeScript" />);
    expect(container.firstChild).toBe(await screen.findByRole('meter'));
  });

  it('should have no axe violations with a label', async () => {
    const { container } = render(<Meter label="TypeScript" value={0.8} />);
    await screen.findByRole('meter', { name: 'TypeScript' });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('should reject a missing name', async () => {
    // @ts-expect-error: aria-label or aria-labelledby is required
    render(<Meter value={0.5} testId="x" />);
    expect(await screen.findByTestId('x')).toBeInTheDocument();
  });
});
