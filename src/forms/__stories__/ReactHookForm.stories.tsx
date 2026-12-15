import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../../base/button';
import { Link } from '../../base/link';
import { Stack } from '../../base/stack';
import { Text } from '../../base/text';
import { Form, FormCheckbox, FormInput, FormSelect, FormTextArea } from '..';

type Values = { email: string; bio: string; plan: string; terms: boolean };

const SignUpForm = () => {
  const [submitted, setSubmitted] = useState<string>();
  const { register, handleSubmit, formState: { errors } } = useForm<Values>();
  // noValidate, because required also shows the marker and the browser would block an empty submit before handleSubmit
  return (
    <Form onSubmit={handleSubmit((values) => setSubmitted(JSON.stringify(values)))} aria-label="Sign up" noValidate>
      <Stack>
        <FormInput
          label="Email" type="email" required error={errors.email?.message}
          {...register('email', { required: 'Enter your email' })}
        />
        <FormTextArea label="Bio" rows={3} {...register('bio')} />
        <FormSelect label="Plan" {...register('plan')}>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </FormSelect>
        <FormCheckbox
          label={<>I accept the <Link href="#terms">terms</Link></>} required error={errors.terms?.message}
          {...register('terms', { required: 'Accept the terms' })}
        />
        <Button type="submit" className="self-start">Sign up</Button>
        {submitted && <Text size="caption" role="status" className="break-words">Submitted {submitted}</Text>}
      </Stack>
    </Form>
  );
};

const meta = {
  title: 'Forms/React Hook Form',
  component: SignUpForm,
  parameters: { controls: { disable: true } },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof SignUpForm>;

export default meta;
type Story = StoryObj<typeof meta>;

// The same form as Native form. register() spreads straight onto each field
export const ReactHookForm: Story = { name: 'React Hook Form' };
