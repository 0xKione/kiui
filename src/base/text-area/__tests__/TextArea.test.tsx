import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { itHonorsTheFormContract } from '../../../../test-utils/form-contract';
import { itAnnouncesChangeOnBlur, itAnnouncesWhenTracked } from '../../../../test-utils/tracking-contract';
import { TextArea, type TextAreaResize, type TextAreaSize, type TextAreaState } from '../TextArea';

const sizes: TextAreaSize[] = ['sm', 'md', 'lg'];
const states: TextAreaState[] = ['default', 'invalid'];
const resizes: TextAreaResize[] = ['none', 'vertical', 'both'];

itHonorsTheBaseContract('TextArea', TextArea, 'textarea');

itHonorsTheFormContract('TextArea', TextArea, {
  props: { defaultValue: 'Hello' },
  value: 'Hello',
  change: (user, control) => user.type(control, 'x'),
});

itAnnouncesWhenTracked('TextArea', TextArea, {
  action: 'change',
  act: async (user, el) => {
    await user.type(el, 'a');
    await user.tab();
  },
});

itAnnouncesChangeOnBlur('TextArea', TextArea);

describe('TextArea', () => {
  it.each(sizes)('should render the %s size', async (size) => {
    render(<TextArea size={size} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it.each(states)('should render the %s state', async (state) => {
    render(<TextArea state={state} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should set aria-invalid only when invalid', async () => {
    render(
      <>
        <TextArea testId="valid" />
        <TextArea state="invalid" testId="invalid" />
      </>,
    );
    expect(await screen.findByTestId('valid')).not.toHaveAttribute('aria-invalid');
    expect(await screen.findByTestId('invalid')).toHaveAttribute('aria-invalid', 'true');
  });

  it('should let a caller override aria-invalid', async () => {
    render(<TextArea state="invalid" aria-invalid={false} testId="x" />);
    expect(await screen.findByTestId('x')).toHaveAttribute('aria-invalid', 'false');
  });

  it.each(resizes)('should render with resize set to %s', async (resize) => {
    render(<TextArea resize={resize} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject a number for size', async () => {
    // @ts-expect-error: size is sm, md or lg, not HTML's number
    render(<TextArea size={20} testId="x" />);
    expect(await screen.findByTestId('x')).not.toHaveAttribute('size');
  });
});
