import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormField } from '../FormField';

const meta = {
  title: 'Compositions/FormField',
  component: FormField,
  args: {
    label: 'Volume',
    hint: 'From 0 to 100',
    children: ({ id, state, 'aria-describedby': describedBy }) => (
      <input
        type="range"
        id={id}
        aria-describedby={describedBy}
        aria-invalid={state === 'invalid' || undefined}
        className="accent-brand-primary"
      />
    ),
  },
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    required: { control: 'boolean' },
    children: { control: false },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

// A control KiUI doesn't have, connected to the label, hint and error. For KiUI's own, use FormInput and the rest
export const CustomControl: Story = { name: 'Custom control' };
