import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../button';
import { Select } from '../../select';
import { Stack } from '../../stack';
import { Input, type InputSize, type InputState } from '../Input';

const sizes: InputSize[] = ['sm', 'md', 'lg'];
const states: InputState[] = ['default', 'invalid'];

const meta = {
  title: 'Base/Input',
  component: Input,
  args: { 'aria-label': 'Email', placeholder: 'ada@example.com' },
  argTypes: {
    size: { control: 'select', options: sizes },
    state: { control: 'select', options: states },
    disabled: { control: 'boolean' },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'md', state: 'default', disabled: false } };

// Every size in each state
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4">
      {sizes.flatMap((size) =>
        states.map((state) => (
          <Input key={`${size}-${state}`} size={size} state={state} aria-label={`${size} ${state}`} defaultValue={`${size}, ${state}`} />
        )),
      )}
      <Input aria-label="Placeholder" placeholder="Placeholder" />
    </div>
  ),
};

// The same size has the same height in all three
export const InARow: Story = {
  name: 'In a row',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4">
      {sizes.map((size) => (
        <Stack key={size} direction="row" gap="sm">
          <Input size={size} aria-label={`Email, ${size}`} defaultValue={size} />
          <Select size={size} aria-label={`Plan, ${size}`}><option>{size}</option></Select>
          <Button size={size}>{size}</Button>
        </Stack>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
