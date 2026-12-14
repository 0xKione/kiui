import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { Label, type LabelSize } from '../Label';

const sizes: LabelSize[] = ['caption', 'body', 'subtitle', 'title', 'headline', 'display'];

itHonorsTheBaseContract('Label', Label, 'label', { children: 'Email' });

describe('Label', () => {
  it.each(sizes)('should render the %s size', async (size) => {
    render(<Label size={size} testId="x">Email</Label>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  // Whether the marker stays out of the accessible name needs real CSS, so that's checked in a browser
  it.each([true, false])('should render with required set to %o', async (required) => {
    render(<Label required={required} testId="x">Email</Label>);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should focus its input when clicked', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Label htmlFor="email">Email</Label>
        <input id="email" />
      </>,
    );
    await user.click(await screen.findByText('Email'));
    expect(await screen.findByRole('textbox', { name: 'Email' })).toHaveFocus();
  });
});
