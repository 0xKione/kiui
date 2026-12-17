import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack, type StackAlign, type StackDirection, type StackGap, type StackPadding } from '../Stack';

const directions: StackDirection[] = ['column', 'row'];
const gaps: StackGap[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];
const aligns: StackAlign[] = ['start', 'center', 'end', 'stretch', 'baseline'];
const paddings: StackPadding[] = ['none', 'sm', 'md', 'lg', 'xl', '2xl'];

// Different text sizes, so every align value looks different
const items = [
  <div key="1" className="bg-muted px-3 text-sm">One</div>,
  <div key="2" className="bg-muted px-3 text-2xl">Two</div>,
  <div key="3" className="bg-muted px-3">Three</div>,
];

const meta = {
  title: 'Base/Stack',
  component: Stack,
  args: { children: items },
  argTypes: {
    direction: { control: 'select', options: directions },
    wrap: { control: 'boolean' },
    gap: { control: 'select', options: gaps },
    align: { control: 'select', options: aligns },
    padding: { control: 'select', options: paddings },
    children: { control: false },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { direction: 'column', gap: 'md', align: 'stretch', padding: 'none' } };

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-6">
      {directions.map((direction) => (
        <div key={direction} className="grid gap-2">
          <span className="text-sm text-secondary">direction {direction}</span>
          <Stack direction={direction}>{items}</Stack>
        </div>
      ))}
      {gaps.map((gap) => (
        <div key={gap} className="grid gap-2">
          <span className="text-sm text-secondary">gap {gap}</span>
          <Stack direction="row" gap={gap}>{items}</Stack>
        </div>
      ))}
      {aligns.map((align) => (
        <div key={align} className="grid gap-2">
          <span className="text-sm text-secondary">align {align}</span>
          <Stack direction="row" align={align}>{items}</Stack>
        </div>
      ))}
      <div className="grid gap-2">
        <span className="text-sm text-secondary">wrap</span>
        <Stack direction="row" wrap className="w-32">{items}</Stack>
      </div>
      {paddings.map((padding) => (
        <div key={padding} className="grid gap-2">
          <span className="text-sm text-secondary">padding {padding}</span>
          <Stack direction="row" padding={padding} className="border border-border">{items}</Stack>
        </div>
      ))}
    </div>
  ),
};
