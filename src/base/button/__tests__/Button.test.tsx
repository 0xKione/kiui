import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Button, type ButtonSize, type ButtonVariant } from '../Button';

const variants: ButtonVariant[] = ['primary', 'secondary', 'ghost', 'danger', 'confirm', 'warning', 'info', 'unstyled'];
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

  // Variant and size classes don't depend on each other (no compoundVariants), so each is covered on its own
  it.each(variants)('should render the %s variant', async (variant) => {
    render(<Button variant={variant} testId="x">Save</Button>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(sizes)('should render the %s size', async (size) => {
    render(<Button size={size} testId="x">Save</Button>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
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
