import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CheckboxSize } from '../../../base/checkbox';
import { Link } from '../../../base/link';
import { FormCheckbox } from '../FormCheckbox';

const sizes: CheckboxSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Compositions/FormCheckbox',
  component: FormCheckbox,
  args: { label: 'Send me news', name: 'news' },
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    size: { control: 'select', options: sizes },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof FormCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'md', required: false, disabled: false } };

export const WithHintAndError: Story = {
  name: 'With hint and error',
  args: {
    required: true,
    label: <>I accept the <Link href="#terms">terms</Link></>,
    hint: 'They changed in December',
    error: 'Accept the terms',
  },
};

// Each box is centered on the first line of its label
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4">
      {sizes.map((size) => (
        <FormCheckbox key={size} size={size} label={`${size}, with a label long enough to wrap onto a second line`} />
      ))}
    </div>
  ),
};
