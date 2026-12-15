import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox, type CheckboxSize } from '../Checkbox';

const sizes: CheckboxSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Base/Checkbox',
  component: Checkbox,
  args: { 'aria-label': 'Terms', defaultChecked: true },
  argTypes: {
    size: { control: 'select', options: sizes },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'md', disabled: false } };

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      {sizes.flatMap((size) =>
        [false, true].map((checked) => (
          <Checkbox key={`${size}-${checked}`} size={size} defaultChecked={checked} aria-label={`${size}, ${checked ? 'ticked' : 'empty'}`} />
        )),
      )}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
