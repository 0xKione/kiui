import type { Meta, StoryObj } from '@storybook/react-vite';
import { Grid, type GridColumns, type GridGap, type GridMinChildWidth } from '../Grid';

const columns: GridColumns[] = [1, 2, 3, 4, 5, 6, 12];
const widths: GridMinChildWidth[] = ['3xs', '2xs', 'xs', 'sm', 'md', 'lg'];
const gaps: GridGap[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];

const items = Array.from({ length: 12 }, (_, index) => (
  <div key={index} className="bg-muted p-3">{index + 1}</div>
));

const meta = {
  title: 'Base/Grid',
  component: Grid,
  args: { children: items },
  argTypes: {
    columns: { control: 'select', options: columns },
    minChildWidth: { control: 'select', options: widths },
    gap: { control: 'select', options: gaps },
    children: { control: false },
  },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { columns: 3, gap: 'md' } };

// Resize the window: fewer columns fit, down to one
export const MinChildWidth: Story = {
  name: 'Min child width',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-6">
      {widths.map((width) => (
        <div key={width} className="grid gap-2">
          <span className="text-sm text-secondary">minChildWidth {width}</span>
          <Grid minChildWidth={width}>{items.slice(0, 6)}</Grid>
        </div>
      ))}
    </div>
  ),
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-6">
      {columns.map((count) => (
        <div key={count} className="grid gap-2">
          <span className="text-sm text-secondary">columns {count}</span>
          <Grid columns={count} gap="sm">{items}</Grid>
        </div>
      ))}
      {gaps.map((gap) => (
        <div key={gap} className="grid gap-2">
          <span className="text-sm text-secondary">gap {gap}</span>
          <Grid columns={3} gap={gap}>{items.slice(0, 6)}</Grid>
        </div>
      ))}
    </div>
  ),
};
