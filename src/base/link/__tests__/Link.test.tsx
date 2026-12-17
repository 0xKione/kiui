import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { itAnnouncesWhenTracked } from '../../../../test-utils/tracking-contract';
import type { ButtonColor, ButtonSize } from '../../button';
import { Link, type LinkVariant } from '../Link';

const variants: LinkVariant[] = ['inline', 'standalone', 'pill', 'solid', 'outline', 'ghost', 'unstyled'];
const colors: ButtonColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];

// Stands in for a router's Link: takes `to` and renders the <a> itself
const RouterLink = ({ to, ...rest }: React.ComponentProps<'a'> & { to: string }) => <a href={to} {...rest} />;

itHonorsTheBaseContract('Link', Link, 'a', { href: '/pricing', children: 'Pricing' });

itAnnouncesWhenTracked('Link', Link, {
  props: { href: '#pricing', children: 'Pricing' },
  action: 'click',
  handler: 'onClick',
  act: (user, el) => user.click(el),
});

itAnnouncesWhenTracked('Link with asChild', Link, {
  props: { asChild: true, children: <a href="#pricing">Pricing</a> },
  action: 'click',
  handler: 'onClick',
  act: (user, el) => user.click(el),
});

describe('Link', () => {
  it('should navigate to its href', async () => {
    render(<Link href="/pricing">Pricing</Link>);
    expect(await screen.findByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
  });

  it.each(variants)('should render the %s variant', async (variant) => {
    render(<Link href="/pricing" variant={variant} testId="x">Pricing</Link>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(colors)('should render in %s on a button variant', async (color) => {
    render(<Link href="/pricing" variant="solid" color={color} testId="x">Pricing</Link>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(sizes)('should render the %s size on a button variant', async (size) => {
    render(<Link href="/pricing" variant="solid" size={size} testId="x">Pricing</Link>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(sizes)('should render the %s size as a pill, in its color', async (size) => {
    render(<Link href="/react" variant="pill" size={size} color="confirm" testId="x">React</Link>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should render an <a> carrying data-testid and classes when asChild wraps a router link', async () => {
    render(
      <Link asChild variant="solid" testId="x" trackingId="nav.pricing">
        <RouterLink to="/pricing">Pricing</RouterLink>
      </Link>,
    );
    const link = await screen.findByRole('link', { name: 'Pricing' });
    expect(link).toHaveAttribute('data-testid', 'x');
    expect(link).toHaveAttribute('href', '/pricing');
    expect(link).toMatchSnapshot();
  });

  it.each([true, 'true'] as const)('should drop href and keep the link role when aria-disabled is %o', async (disabled) => {
    const { container } = render(<Link href="/pricing" aria-disabled={disabled}>Pricing</Link>);
    const link = await screen.findByRole('link', { name: 'Pricing' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each([false, 'false'] as const)('should keep href when aria-disabled is %o', async (disabled) => {
    render(<Link href="/pricing" aria-disabled={disabled}>Pricing</Link>);
    expect(await screen.findByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
  });

  it("should let a caller's role win when disabled", async () => {
    render(<Link href="/pricing" aria-disabled role="menuitem">Pricing</Link>);
    expect(await screen.findByRole('menuitem', { name: 'Pricing' })).toBeInTheDocument();
  });

  it("should leave the child's destination alone when asChild is disabled", async () => {
    render(
      <Link asChild aria-disabled>
        <RouterLink to="/pricing">Pricing</RouterLink>
      </Link>,
    );
    expect(await screen.findByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
  });

  it('should reject a missing destination', async () => {
    // @ts-expect-error: href or asChild is required
    render(<Link testId="x">Pricing</Link>);
    expect(await screen.findByTestId('x')).toBeInTheDocument();
  });
});
