import type { Meta, StoryObj } from '@storybook/react-vite';
import { useActionState } from 'react';
import { Button } from '../../base/button';
import { Link } from '../../base/link';
import { Stack } from '../../base/stack';
import { Text } from '../../base/text';
import { ButtonGroup } from '../../compositions/button-group';
import { Form, FormCheckbox, FormInput, FormSelect, FormTextArea } from '..';

type State = { error?: string; submitted?: string };

// Stands in for a server action. The browser checks the required fields, and only this knows which emails are taken
const signUp = async (_previous: State, formData: FormData): Promise<State> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  if (formData.get('email') === 'taken@example.com') return { error: 'That email is taken' };
  return { submitted: JSON.stringify(Object.fromEntries(formData)) };
};

const SignUpForm = () => {
  const [state, action, isPending] = useActionState(signUp, {});
  return (
    <Form action={action} aria-label="Sign up">
      <Stack>
        <FormInput
          label="Email" name="email" type="email" required
          hint="Try taken@example.com to get an error" error={state.error}
        />
        <FormTextArea label="Bio" name="bio" rows={3} />
        <FormSelect label="Plan" name="plan">
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </FormSelect>
        <FormCheckbox label={<>I accept the <Link href="#terms">terms</Link></>} name="terms" required />
        {/* Clear is disabled while the action runs: Form can't tell its reset from React's */}
        <ButtonGroup aria-label="Form actions">
          <Button type="submit" disabled={isPending}>Sign up</Button>
          <Button type="reset" variant="outline" color="primary" disabled={isPending}>Clear</Button>
        </ButtonGroup>
        {/* Not an <output>, because resetting the form would reset its text too */}
        {state.submitted && <Text size="caption" role="status" className="break-words">Submitted {state.submitted}</Text>}
      </Stack>
    </Form>
  );
};

const meta = {
  title: 'Forms/Native form',
  component: SignUpForm,
  parameters: { controls: { disable: true } },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof SignUpForm>;

export default meta;
type Story = StoryObj<typeof meta>;

// A server action through useActionState, with no form library
export const NativeForm: Story = { name: 'Native form' };
