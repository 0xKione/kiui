import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select, type SelectSize, type SelectState } from '../Select';

const sizes: SelectSize[] = ['sm', 'md', 'lg'];
const states: SelectState[] = ['default', 'invalid'];

const options = (
  <>
    <option value="free">Free</option>
    <option value="pro">Pro, with unlimited projects and priority support</option>
  </>
);

const meta = {
  title: 'Base/Select',
  component: Select,
  args: { 'aria-label': 'Plan', children: options },
  argTypes: {
    size: { control: 'select', options: sizes },
    state: { control: 'select', options: states },
    children: { control: false },
    disabled: { control: 'boolean' },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'md', state: 'default', disabled: false } };

// Every size in each state, then text that stops before the arrow, right-to-left included
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4">
      {sizes.flatMap((size) =>
        states.map((state) => (
          <Select key={`${size}-${state}`} size={size} state={state} aria-label={`${size} ${state}`}>
            <option>{size}, {state}</option>
          </Select>
        )),
      )}
      <Select aria-label="Long option" defaultValue="pro">{options}</Select>
      <div dir="rtl"><Select aria-label="Right to left" defaultValue="pro">{options}</Select></div>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
