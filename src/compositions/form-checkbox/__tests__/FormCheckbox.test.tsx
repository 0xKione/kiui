import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { itHonorsTheFieldContract } from '../../../../test-utils/field-contract';
import type { CheckboxSize } from '../../../base/checkbox';
import { FormCheckbox } from '../FormCheckbox';

const sizes: CheckboxSize[] = ['sm', 'md', 'lg'];

itHonorsTheFieldContract('FormCheckbox', FormCheckbox, 'input', {}, { labelTestId: 'x__input__label' });

describe('FormCheckbox', () => {
  it('should tick when its label is clicked', async () => {
    render(<FormCheckbox label="Send me news" />);
    await userEvent.click(await screen.findByText('Send me news'));
    expect(await screen.findByRole('checkbox', { name: 'Send me news' })).toBeChecked();
  });

  it.each(sizes)('should line up the %s size with its label', async (size) => {
    render(<FormCheckbox label="Send me news" size={size} id="news" testId="news" />);
    expect(await screen.findByTestId('news')).toMatchSnapshot();
  });
});
