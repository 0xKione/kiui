import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { itHonorsTheFormContract } from '../../../../test-utils/form-contract';
import { itAnnouncesChangeOnBlur, itAnnouncesWhenTracked } from '../../../../test-utils/tracking-contract';
import { Input, type InputSize, type InputState } from '../Input';

const sizes: InputSize[] = ['sm', 'md', 'lg'];
const states: InputState[] = ['default', 'invalid'];

itHonorsTheBaseContract('Input', Input, 'input');

itHonorsTheFormContract('Input', Input, {
  props: { defaultValue: 'ada@example.com' },
  value: 'ada@example.com',
  change: (user, control) => user.type(control, 'x'),
});

itAnnouncesWhenTracked('Input', Input, {
  action: 'change',
  act: async (user, el) => {
    await user.type(el, 'a');
    await user.tab();
  },
});

itAnnouncesChangeOnBlur('Input', Input);

describe('Input', () => {
  it.each(sizes)('should render the %s size', async (size) => {
    render(<Input size={size} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(states)('should render the %s state', async (state) => {
    render(<Input state={state} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should set aria-invalid only when invalid', async () => {
    render(
      <>
        <Input testId="valid" />
        <Input state="invalid" testId="invalid" />
      </>,
    );
    expect(await screen.findByTestId('valid')).not.toHaveAttribute('aria-invalid');
    expect(await screen.findByTestId('invalid')).toHaveAttribute('aria-invalid', 'true');
  });

  it('should let a caller override aria-invalid', async () => {
    render(<Input state="invalid" aria-invalid={false} testId="x" />);
    expect(await screen.findByTestId('x')).toHaveAttribute('aria-invalid', 'false');
  });

  it('should reject a number for size', async () => {
    // @ts-expect-error: size is sm, md or lg, not HTML's number
    render(<Input size={20} testId="x" />);
    expect(await screen.findByTestId('x')).not.toHaveAttribute('size');
  });
});
