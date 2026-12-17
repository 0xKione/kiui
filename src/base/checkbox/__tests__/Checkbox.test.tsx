import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { itHonorsTheFormContract } from '../../../../test-utils/form-contract';
import { itAnnouncesWhenTracked } from '../../../../test-utils/tracking-contract';
import { Checkbox, type CheckboxProps, type CheckboxSize } from '..';

const sizes: CheckboxSize[] = ['sm', 'md', 'lg'];

itHonorsTheBaseContract('Checkbox', Checkbox, 'input');

itHonorsTheFormContract('Checkbox', Checkbox, {
  props: { defaultChecked: true },
  value: 'on',
  change: (user, control) => user.click(control),
});

itAnnouncesWhenTracked('Checkbox', Checkbox, {
  action: 'change',
  handler: 'onChange',
  act: (user, el) => user.click(el),
});

describe('Checkbox', () => {
  it.each(sizes)('should render the %s size', async (size) => {
    render(<Checkbox size={size} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should submit nothing until it is ticked', async () => {
    render(<form data-testid="form"><Checkbox name="terms" aria-label="Terms" /></form>);
    const form = await screen.findByTestId<HTMLFormElement>('form');
    expect(new FormData(form).has('terms')).toBe(false);
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Terms' }));
    expect(new FormData(form).get('terms')).toBe('on');
  });

  it('should toggle with Space', async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Terms" />);
    const checkbox = await screen.findByRole('checkbox', { name: 'Terms' });
    await user.tab();
    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();
  });

  it('should tick when its label is clicked, and put the IDs on the box', async () => {
    render(<Checkbox label="Send me news" testId="x" trackingId="news" />);
    await userEvent.click(await screen.findByText('Send me news'));
    const box = await screen.findByRole('checkbox', { name: 'Send me news' });
    expect(box).toBeChecked();
    expect(box).toBe(await screen.findByTestId('x'));
    expect(box).toHaveAttribute('data-track-id', 'news');
    expect(await screen.findByTestId('x__label')).toHaveTextContent('Send me news');
  });

  it("should use a caller's id and ref with a label", async () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox label="Send me news" id="news" ref={ref} />);
    const box = await screen.findByRole('checkbox', { name: 'Send me news' });
    expect(box).toHaveAttribute('id', 'news');
    expect(ref.current).toBe(box);
  });

  it('should show the required marker on its label, and require the box', async () => {
    render(<Checkbox label="I accept the terms" required testId="x" />);
    expect(await screen.findByRole('checkbox', { name: 'I accept the terms' })).toBeRequired();
    expect(await screen.findByTestId('x__label')).toMatchSnapshot();
  });

  it.each(sizes)('should line up the %s size with its label', async (size) => {
    const { container } = render(<Checkbox label="Send me news" size={size} id="news" />);
    await screen.findByRole('checkbox', { name: 'Send me news' });
    expect(container.firstChild).toMatchSnapshot();
  });

  it.each([undefined, null, false, ''])('should render the box alone when label is %o', async (label) => {
    const { container } = render(<Checkbox label={label} aria-label="Terms" />);
    expect(container.firstChild).toBe(await screen.findByRole('checkbox'));
  });

  it('should have no axe violations with a label', async () => {
    const { container } = render(<Checkbox label="Send me news" />);
    await screen.findByRole('checkbox', { name: 'Send me news' });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('should reject type', () => {
    // @ts-expect-error: it's always a checkbox
    const props: CheckboxProps = { type: 'radio' };
    expect(props).toBeDefined();
  });

  it('should reject a number for size', async () => {
    // @ts-expect-error: size is sm, md or lg, not HTML's number
    render(<Checkbox size={20} testId="x" />);
    expect(await screen.findByTestId('x')).not.toHaveAttribute('size');
  });
});
