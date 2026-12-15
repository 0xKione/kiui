import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { itHonorsTheFormContract } from '../../../../test-utils/form-contract';
import { itAnnouncesWhenTracked } from '../../../../test-utils/tracking-contract';
import { Checkbox, type CheckboxProps, type CheckboxSize } from '../Checkbox';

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
