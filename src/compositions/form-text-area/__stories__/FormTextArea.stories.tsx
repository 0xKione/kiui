import type { Meta, StoryObj } from '@storybook/react-vite';
import type { TextAreaSize } from '../../../base/text-area';
import { FormTextArea } from '../FormTextArea';

const sizes: TextAreaSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Compositions/FormTextArea',
  component: FormTextArea,
  args: { label: 'Bio', name: 'bio', rows: 4 },
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    size: { control: 'select', options: sizes },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof FormTextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'md', required: false, disabled: false } };

export const WithHintAndError: Story = {
  name: 'With hint and error',
  args: { required: true, hint: 'Shown on your profile', error: 'Tell us about you' },
};
