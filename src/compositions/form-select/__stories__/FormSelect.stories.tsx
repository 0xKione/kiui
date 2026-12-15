import type { Meta, StoryObj } from '@storybook/react-vite';
import type { SelectSize } from '../../../base/select';
import { FormSelect } from '../FormSelect';

const sizes: SelectSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Compositions/FormSelect',
  component: FormSelect,
  args: {
    label: 'Plan',
    name: 'plan',
    children: (
      <>
        <option value="">Pick one</option>
        <option value="free">Free</option>
        <option value="pro">Pro</option>
      </>
    ),
  },
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    size: { control: 'select', options: sizes },
    children: { control: false },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof FormSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'md', required: false, disabled: false } };

export const WithHintAndError: Story = {
  name: 'With hint and error',
  args: { required: true, hint: 'You can change it later', error: 'Pick a plan' },
};
