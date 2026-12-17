import type { Meta, StoryObj } from '@storybook/react-vite';
import { Meter, type MeterColor, type MeterSize } from '../Meter';

const colors: MeterColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const sizes: MeterSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Base/Meter',
  component: Meter,
  args: { 'aria-label': 'React', value: 4, max: 5 },
  argTypes: {
    color: { control: 'select', options: colors },
    size: { control: 'select', options: sizes },
    value: { control: 'number' },
    max: { control: 'number' },
    steps: { control: 'number' },
  },
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { color: 'brand-primary', size: 'md', steps: 5 } };

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4">
      {sizes.map((size) => (
        <Meter key={size} aria-label={size} value={0.6} size={size} />
      ))}
      {colors.map((color) => (
        <div key={color} className="grid grid-cols-3 items-center gap-4">
          <span className="text-sm text-secondary">{color}</span>
          <Meter aria-label={color} value={0.6} color={color} />
          <Meter aria-label={`${color}, in steps`} value={3} max={5} steps={5} color={color} />
        </div>
      ))}
    </div>
  ),
};

// A label shown above the bar names it, so it needs no aria-label
export const WithLabel: Story = {
  name: 'With a label',
  args: { 'aria-label': undefined, label: 'React', steps: 5 },
};
