import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FormField } from '../FormField';

describe('FormField', () => {
  it('should connect a custom control to its label, hint and error', async () => {
    render(
      <FormField label="Start date" hint="Weekdays only" error="Pick a date" testId="start" required>
        {({ testId, state, ...control }) => (
          <input {...control} data-testid={testId} aria-invalid={state === 'invalid'} />
        )}
      </FormField>,
    );
    const control = await screen.findByRole('textbox', { name: 'Start date' });
    expect(control).toHaveAccessibleDescription('Weekdays only Pick a date');
    expect(control).toHaveAttribute('data-testid', 'start__input');
    expect(control).toBeInvalid();
    expect(control).toBeRequired();
  });

  it('should give two fields different ids', async () => {
    render(
      <>
        <FormField label="First">{({ id }) => <input id={id} />}</FormField>
        <FormField label="Second">{({ id }) => <input id={id} />}</FormField>
      </>,
    );
    const first = await screen.findByRole('textbox', { name: 'First' });
    const second = await screen.findByRole('textbox', { name: 'Second' });
    expect(first.id).not.toBe(second.id);
  });
});
