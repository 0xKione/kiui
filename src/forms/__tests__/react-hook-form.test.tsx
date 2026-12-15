import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../../base/button';
import { Form, FormCheckbox, FormInput, FormSelect, FormTextArea } from '..';

type Values = { email: string; bio: string; plan: string; terms: boolean };

// noValidate, because required also shows the marker and the browser would block an empty submit before handleSubmit
const SignUp = ({ onSubmit }: { onSubmit: (values: Values) => void }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<Values>();
  return (
    <Form onSubmit={handleSubmit((values) => onSubmit(values))} aria-label="Sign up" noValidate>
      <FormInput
        label="Email" type="email" required error={errors.email?.message}
        {...register('email', { required: 'Enter your email' })}
      />
      <FormTextArea
        label="Bio" required error={errors.bio?.message} {...register('bio', { required: 'Tell us about you' })}
      />
      <FormSelect
        label="Plan" required error={errors.plan?.message} {...register('plan', { required: 'Pick a plan' })}
      >
        <option value="">Pick one</option>
        <option value="pro">Pro</option>
      </FormSelect>
      <FormCheckbox
        label="I accept the terms" required error={errors.terms?.message}
        {...register('terms', { required: 'Accept the terms' })}
      />
      <Button type="submit">Sign up</Button>
    </Form>
  );
};

describe('A React Hook Form form', () => {
  it('should submit every value', async () => {
    const onSubmit = vi.fn<(values: Values) => void>();
    const user = userEvent.setup();
    render(<SignUp onSubmit={onSubmit} />);
    await user.type(await screen.findByRole('textbox', { name: 'Email' }), 'ada@example.com');
    await user.type(await screen.findByRole('textbox', { name: 'Bio' }), 'Hello');
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Plan' }), 'pro');
    await user.click(await screen.findByRole('checkbox', { name: 'I accept the terms' }));
    await user.click(await screen.findByRole('button', { name: 'Sign up' }));
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@example.com', bio: 'Hello', plan: 'pro', terms: true });
  });

  it('should show each error and focus the first invalid field', async () => {
    const onSubmit = vi.fn<(values: Values) => void>();
    render(<SignUp onSubmit={onSubmit} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign up' }));
    const alerts = await screen.findAllByRole('alert');
    expect(alerts.map((alert) => alert.textContent)).toEqual([
      'Enter your email', 'Tell us about you', 'Pick a plan', 'Accept the terms',
    ]);
    expect(await screen.findByRole('textbox', { name: 'Email' })).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
