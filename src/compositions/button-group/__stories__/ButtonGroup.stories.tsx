import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../../base/button';
import {
  ButtonGroup, type ButtonGroupAlign, type ButtonGroupDirection, type ButtonGroupGap,
} from '../ButtonGroup';

const directions: ButtonGroupDirection[] = ['row', 'column'];
const gaps: ButtonGroupGap[] = ['none', 'xs', 'sm', 'md', 'lg'];
const aligns: ButtonGroupAlign[] = ['start', 'center', 'end', 'stretch', 'baseline'];

const buttons = [
  <Button key="cancel" variant="outline" color="primary">Cancel</Button>,
  <Button key="save">Save</Button>,
];

const meta = {
  title: 'Compositions/ButtonGroup',
  component: ButtonGroup,
  args: { 'aria-label': 'Plan actions', children: buttons },
  argTypes: {
    direction: { control: 'select', options: directions },
    gap: { control: 'select', options: gaps },
    align: { control: 'select', options: aligns },
    children: { control: false },
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

// align starts unset, because its default depends on direction
export const Playground: Story = { args: { direction: 'row', gap: 'sm' } };

export const Directions: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="grid w-80 gap-6">
      {directions.map((direction) => (
        <ButtonGroup key={direction} {...args} aria-label={`Plan actions, ${direction}`} direction={direction} />
      ))}
    </div>
  ),
};

// A ghost has no default size. size="md" gives it the same height and click area as the others
export const MixedVariants: Story = {
  name: 'Mixed variants',
  parameters: { controls: { disable: true } },
  args: {
    children: [
      <Button key="delete" variant="ghost" color="danger" size="md">Delete</Button>,
      ...buttons,
    ],
  },
};

export const Wrapping: Story = {
  parameters: { controls: { disable: true } },
  args: {
    children: ['Day', 'Week', 'Month', 'Quarter', 'Year'].map((label) => (
      <Button key={label} variant="outline">{label}</Button>
    )),
  },
  render: (args) => (
    <div className="w-60 border border-border">
      <ButtonGroup {...args} />
    </div>
  ),
};
