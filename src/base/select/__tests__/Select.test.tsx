import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { itHonorsTheFormContract } from '../../../../test-utils/form-contract';
import { itAnnouncesWhenTracked } from '../../../../test-utils/tracking-contract';
import { Select, type SelectProps, type SelectSize, type SelectState } from '../Select';

const sizes: SelectSize[] = ['sm', 'md', 'lg'];
const states: SelectState[] = ['default', 'invalid'];

const options = (
  <>
    <option value="free">Free</option>
    <option value="pro">Pro</option>
  </>
);

itHonorsTheBaseContract('Select', Select, 'select');

itHonorsTheFormContract('Select', Select, {
  props: { defaultValue: 'pro', children: options },
  value: 'pro',
  change: (user, control) => user.selectOptions(control, 'free'),
});

itAnnouncesWhenTracked('Select', Select, {
  props: { children: options },
  action: 'change',
  handler: 'onChange',
  act: (user, el) => user.selectOptions(el, 'pro'),
});

describe('Select', () => {
  it.each(sizes)('should render the %s size', async (size) => {
    render(<Select size={size} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(states)('should render the %s state', async (state) => {
    render(<Select state={state} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should set aria-invalid only when invalid', async () => {
    render(
      <>
        <Select testId="valid" />
        <Select state="invalid" testId="invalid" />
      </>,
    );
    expect(await screen.findByTestId('valid')).not.toHaveAttribute('aria-invalid');
    expect(await screen.findByTestId('invalid')).toHaveAttribute('aria-invalid', 'true');
  });

  it('should let a caller override aria-invalid', async () => {
    render(<Select state="invalid" aria-invalid={false} testId="x" />);
    expect(await screen.findByTestId('x')).toHaveAttribute('aria-invalid', 'false');
  });

  it('should reject multiple', () => {
    // @ts-expect-error: a fixed height would clip the list
    const props: SelectProps = { multiple: true };
    expect(props).toBeDefined();
  });

  it('should reject a number for size', async () => {
    // @ts-expect-error: size is sm, md or lg, not HTML's number
    render(<Select size={20} testId="x" />);
    expect(await screen.findByTestId('x')).not.toHaveAttribute('size');
  });
});
