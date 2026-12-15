import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useActionState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { itHonorsTheBaseContract } from '../../../../test-utils/base-contract';
import { itAnnouncesWhenTracked } from '../../../../test-utils/tracking-contract';
import { Button } from '../../button';
import { Checkbox } from '../../checkbox';
import { Input } from '../../input';
import { Select } from '../../select';
import { Text } from '../../text';
import { TextArea } from '../../text-area';
import { Form, type FormProps } from '../Form';

itHonorsTheBaseContract('Form', Form, 'form', { 'aria-label': 'Sign up' });

// React Hook Form prevents the default, and the submit still counts
itAnnouncesWhenTracked('Form', Form, {
  props: { onSubmit: (event: React.FormEvent) => event.preventDefault() },
  action: 'submit',
  act: async (_user, el) => fireEvent.submit(el),
});

type State = { count: number; saved?: boolean };
type SignUpProps = Omit<FormProps, 'action' | 'clearOnSubmit'> & {
  clearOnSubmit?: boolean | 'when saved';
  /** Whether each submit succeeds, in order */
  outcomes?: boolean[];
};

const SignUp = ({ clearOnSubmit, outcomes = [], ...rest }: SignUpProps) => {
  const [state, action] = useActionState<State, FormData>(
    async ({ count }) => ({ count: count + 1, saved: outcomes[count] ?? false }),
    { count: 0 },
  );
  return (
    <Form
      aria-label="Sign up"
      {...rest}
      action={action}
      clearOnSubmit={clearOnSubmit === 'when saved' ? state.saved : clearOnSubmit}
    >
      <Input aria-label="Email" name="email" />
      <TextArea aria-label="Bio" name="bio" />
      <Select aria-label="Plan" name="plan">
        <option value="free">Free</option>
        <option value="pro">Pro</option>
      </Select>
      <Checkbox aria-label="Terms" name="terms" />
      <Button type="submit">Save</Button>
      <Button type="reset">Clear</Button>
      <Text>Submits: {state.count}</Text>
    </Form>
  );
};

const filled = { email: 'ada@example.com', bio: 'Hello', plan: 'pro', terms: true };
const empty = { email: '', bio: '', plan: 'free', terms: false };

// Not user.type for the text: after a reset, user-event types onto the value from before it
const fill = async () => {
  fireEvent.change(await screen.findByRole('textbox', { name: 'Email' }), { target: { value: filled.email } });
  fireEvent.change(await screen.findByRole('textbox', { name: 'Bio' }), { target: { value: filled.bio } });
  await userEvent.selectOptions(await screen.findByRole('combobox', { name: 'Plan' }), filled.plan);
  await userEvent.click(await screen.findByRole('checkbox', { name: 'Terms' }));
};
const press = async (name: string) => userEvent.click(await screen.findByRole('button', { name }));
const submit = async (count: number) => {
  await press('Save');
  await screen.findByText(`Submits: ${count}`);
};
const form = () => screen.findByRole('form', { name: 'Sign up' });

describe('Form', () => {
  it('should keep every value after an action that returns an error', async () => {
    render(<SignUp />);
    await fill();
    await submit(1);
    expect(await form()).toHaveFormValues(filled);
    await submit(2);
    expect(await form()).toHaveFormValues(filled);
  });

  it('should clear after every submit with clearOnSubmit', async () => {
    render(<SignUp clearOnSubmit />);
    await fill();
    await submit(1);
    expect(await form()).toHaveFormValues(empty);
    await fill();
    await submit(2);
    expect(await form()).toHaveFormValues(empty);
  });

  it('should clear only after a success when clearOnSubmit is the result', async () => {
    render(<SignUp clearOnSubmit="when saved" outcomes={[false, true, false]} />);
    await fill();
    await submit(1);
    expect(await form()).toHaveFormValues(filled);
    await submit(2);
    expect(await form()).toHaveFormValues(empty);
    await fill();
    await submit(3);
    expect(await form()).toHaveFormValues(filled);
  });

  it('should let a reset button clear it before and after a submit', async () => {
    render(<SignUp />);
    await fill();
    await press('Clear');
    expect(await form()).toHaveFormValues(empty);
    await fill();
    await submit(1);
    await press('Clear');
    expect(await form()).toHaveFormValues(empty);
  });

  // method="dialog" submits without navigating, which jsdom can't do
  it("should let a reset button clear it after a submit that isn't a React action", async () => {
    const onSubmit = vi.fn<() => void>();
    render(
      <Form method="dialog" onSubmit={onSubmit}>
        <Input aria-label="Email" />
        <Button type="submit">Save</Button>
        <Button type="reset">Clear</Button>
      </Form>,
    );
    const email = await screen.findByRole('textbox', { name: 'Email' });
    await userEvent.type(email, filled.email);
    await press('Save');
    expect(onSubmit).toHaveBeenCalledOnce();
    await press('Clear');
    expect(email).toHaveValue('');
  });

  it("should call the caller's onSubmit, and onReset only when it clears", async () => {
    const onSubmit = vi.fn<() => void>();
    const onReset = vi.fn<() => void>();
    render(<SignUp onSubmit={onSubmit} onReset={onReset} />);
    await submit(1);
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onReset).not.toHaveBeenCalled();
    await press('Clear');
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("should let a caller's onReset stop a reset button", async () => {
    render(<SignUp onReset={(event) => event.preventDefault()} />);
    await fill();
    await press('Clear');
    expect(await form()).toHaveFormValues(filled);
  });
});
