import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox, type CheckboxSize } from '..';
import { Link } from '../../link';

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

// The box lines up with the label's first line at each size. Clicking the label ticks it
export const WithLabel: Story = {
  name: 'With a label',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex max-w-xs flex-col gap-4">
      {sizes.map((size) => (
        <Checkbox key={size} size={size} label={`Send me news, at size ${size}, with a label that runs onto two lines`} />
      ))}
      <Checkbox required label={<>I accept the <Link href="#terms">terms</Link></>} />
    </div>
  ),
};
