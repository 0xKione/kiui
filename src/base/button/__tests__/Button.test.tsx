import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Button, type ButtonColor, type ButtonSize, type ButtonVariant } from '../Button';

const shapes: ButtonVariant[] = ['solid', 'outline', 'ghost']; // the ones color applies to
const colors: ButtonColor[] = ['brand', 'primary', 'secondary', 'tertiary', 'confirm', 'warning', 'danger'];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];

itHonorsTheBaseContract('Button', Button, 'button', { children: 'Save' });

describe('Button', () => {
  it('should default to type="button"', async () => {
    render(<Button>Save</Button>);
    expect(await screen.findByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('should keep type="submit" when it is passed', async () => {
    render(<Button type="submit">Save</Button>);
    expect(await screen.findByRole('button', { name: 'Save' })).toHaveAttribute('type', 'submit');
  });

  it("should let a caller's data-testid override testId", async () => {
    render(<Button testId="from-prop" data-testid="from-caller">Save</Button>);
    expect(await screen.findByTestId('from-caller')).toBeInTheDocument();
    expect(screen.queryByTestId('from-prop')).toBeNull();
  });

  // Variant and color combine, so every pair is covered. Size doesn't depend on either
  describe.each(shapes)('%s', (variant) => {
    it.each(colors)('should render in %s', async (color) => {
      render(<Button variant={variant} color={color} testId="x">Save</Button>);
      expect(await screen.findByTestId('x')).toMatchSnapshot();
    });
  });

  it('should add no colors when unstyled', async () => {
    render(<Button variant="unstyled" color="danger" testId="x">Save</Button>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should be solid brand by default', async () => {
    render(<Button testId="x">Save</Button>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(sizes)('should render the %s size', async (size) => {
    render(<Button size={size} testId="x">Save</Button>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it("should let a caller's hover class replace its own", async () => {
    render(<Button className="bg-promo hover:bg-promo/90" testId="x">Save</Button>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject href', async () => {
    // @ts-expect-error: navigation belongs to Link
    render(<Button href="/pricing">Save</Button>);
    expect(await screen.findByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('should have no axe violations when disabled', async () => {
    const { container } = render(<Button disabled>Save</Button>);
    await screen.findByRole('button', { name: 'Save' });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('should call onClick when clicked', async () => {
    const onClick = vi.fn<() => void>();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Save</Button>);
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('should not call onClick when disabled', async () => {
    const onClick = vi.fn<() => void>();
    const user = userEvent.setup();
    render(<Button onClick={onClick} disabled>Save</Button>);
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
