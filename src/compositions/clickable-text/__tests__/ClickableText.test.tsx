import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import {
  ClickableText, type ClickableTextColor, type ClickableTextSize, type ClickableTextWeight,
} from '../ClickableText';

const colors: ClickableTextColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const sizes: ClickableTextSize[] = ['caption', 'body', 'subtitle', 'title', 'headline', 'display'];
const weights: ClickableTextWeight[] = ['normal', 'medium', 'semibold', 'bold'];

itHonorsTheBaseContract('ClickableText', ClickableText, 'button', { children: 'Resend' });

describe('ClickableText', () => {
  it('should default to type="button"', async () => {
    render(<ClickableText>Resend</ClickableText>);
    expect(await screen.findByRole('button', { name: 'Resend' })).toHaveAttribute('type', 'button');
  });

  it('should call onClick when clicked', async () => {
    const onClick = vi.fn<() => void>();
    const user = userEvent.setup();
    render(<ClickableText onClick={onClick}>Resend</ClickableText>);
    await user.click(await screen.findByRole('button', { name: 'Resend' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it.each([['Enter', '{Enter}'], ['Space', ' ']])('should call onClick when %s is pressed', async (_name, key) => {
    const onClick = vi.fn<() => void>();
    const user = userEvent.setup();
    render(<ClickableText onClick={onClick}>Resend</ClickableText>);
    await user.tab();
    expect(await screen.findByRole('button', { name: 'Resend' })).toHaveFocus();
    await user.keyboard(key);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('should not call onClick when disabled', async () => {
    const onClick = vi.fn<() => void>();
    const user = userEvent.setup();
    render(<ClickableText onClick={onClick} disabled>Resend</ClickableText>);
    await user.click(await screen.findByRole('button', { name: 'Resend' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('should be brand-primary, medium weight and inherit its size by default', async () => {
    render(<ClickableText testId="x">Resend</ClickableText>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(colors)('should render in %s', async (color) => {
    render(<ClickableText color={color} testId="x">Resend</ClickableText>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(sizes)('should render the %s size', async (size) => {
    render(<ClickableText size={size} testId="x">Resend</ClickableText>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(weights)('should render the %s weight', async (weight) => {
    render(<ClickableText weight={weight} testId="x">Resend</ClickableText>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should let a caller position its label', async () => {
    render(<ClickableText className="justify-start text-start" testId="x">Resend</ClickableText>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject href', async () => {
    // @ts-expect-error: navigation belongs to Link
    render(<ClickableText href="/pricing">Resend</ClickableText>);
    expect(await screen.findByRole('button', { name: 'Resend' })).toBeInTheDocument();
  });

  it('should reject variant', async () => {
    // @ts-expect-error: it always reads as text
    render(<ClickableText variant="solid">Resend</ClickableText>);
    expect(await screen.findByRole('button', { name: 'Resend' })).toBeInTheDocument();
  });

  it('should reject the colors only Text has', async () => {
    // @ts-expect-error: its colors are Button's
    render(<ClickableText color="link">Resend</ClickableText>);
    expect(await screen.findByRole('button', { name: 'Resend' })).toBeInTheDocument();
  });
});
