import type { Meta, StoryObj } from '@storybook/react-vite';
import type { InputSize } from '../../../base/input';
import { FormInput } from '../FormInput';

const sizes: InputSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Compositions/FormInput',
  component: FormInput,
  args: { label: 'Email', name: 'email', type: 'email' },
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    size: { control: 'select', options: sizes },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof FormInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'md', required: false, disabled: false } };

export const WithHintAndError: Story = {
  name: 'With hint and error',
  args: { required: true, hint: 'We only use it to sign you in', error: 'That email is taken', defaultValue: 'taken@example.com' },
};
