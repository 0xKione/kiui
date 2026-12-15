import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useActionState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../../base/button';
import { Form, FormCheckbox, FormInput, FormSelect, FormTextArea } from '..';

type State = { error?: string };

const SignUp = ({ onSubmit }: { onSubmit: (values: object) => void }) => {
  const [state, action] = useActionState<State, FormData>(async (_previous, formData) => {
    onSubmit(Object.fromEntries(formData));
    return formData.get('email') === 'taken@example.com' ? { error: 'That email is taken' } : {};
  }, {});
  return (
    <Form action={action} aria-label="Sign up">
      <FormInput label="Email" name="email" type="email" required error={state.error} />
      <FormTextArea label="Bio" name="bio" />
      <FormSelect label="Plan" name="plan">
        <option value="free">Free</option>
        <option value="pro">Pro</option>
      </FormSelect>
      <FormCheckbox label="I accept the terms" name="terms" required />
      <Button type="submit">Sign up</Button>
    </Form>
  );
};

describe('A native form', () => {
  it('should submit, show the error, keep the values, then submit the corrected form', async () => {
    const onSubmit = vi.fn<(values: object) => void>();
    const user = userEvent.setup();
    render(<SignUp onSubmit={onSubmit} />);
    const email = await screen.findByRole('textbox', { name: 'Email' });
    await user.type(email, 'taken@example.com');
    await user.type(await screen.findByRole('textbox', { name: 'Bio' }), 'Hello');
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Plan' }), 'pro');
    await user.click(await screen.findByRole('checkbox', { name: 'I accept the terms' }));
    await user.click(await screen.findByRole('button', { name: 'Sign up' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('That email is taken');
    const entered = { email: 'taken@example.com', bio: 'Hello', plan: 'pro', terms: 'on' };
    expect(onSubmit).toHaveBeenLastCalledWith(entered);
    expect(email).toBeInvalid();
    expect(await screen.findByRole('form', { name: 'Sign up' })).toHaveFormValues({ ...entered, terms: true });

    await user.clear(email);
    await user.type(email, 'ada@example.com');
    await user.click(await screen.findByRole('button', { name: 'Sign up' }));
    await vi.waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(onSubmit).toHaveBeenLastCalledWith({ ...entered, email: 'ada@example.com' });
  });

  it('should leave required fields to the browser', async () => {
    const onSubmit = vi.fn<(values: object) => void>();
    render(<SignUp onSubmit={onSubmit} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign up' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
