import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tag } from '../../../base/tag';
import { DataTable, type DataTableColumn } from '../DataTable';

type Option = { id: string; name: string; size: number; support: string; status: 'Chosen' | 'Considered' };

const rows: Option[] = [
  { id: 'dialog', name: 'Native dialog', size: 0, support: 'Every current browser', status: 'Chosen' },
  { id: 'radix', name: 'Radix Dialog', size: 12, support: 'Every current browser, through JavaScript', status: 'Considered' },
  { id: 'headless', name: 'Headless UI', size: 9, support: 'Every current browser, through JavaScript', status: 'Considered' },
];

const columns: DataTableColumn<Option>[] = [
  { key: 'name', header: 'Option', rowHeader: true },
  { key: 'size', header: 'Size (kB)' },
  { key: 'support', header: 'Support' },
  {
    key: 'status',
    header: 'Status',
    cell: (row) => <Tag color={row.status === 'Chosen' ? 'confirm' : 'secondary'}>{row.status}</Tag>,
  },
];

const meta = {
  title: 'Compositions/DataTable',
  component: DataTable,
  args: { caption: 'Dialog options', rows, columns, rowKey: 'id' },
  argTypes: { scroll: { control: 'boolean' } },
} satisfies Meta<typeof DataTable<Option>>;

export default meta;
type Story = StoryObj<typeof meta>;

// Below 640px each row stacks, with each cell's header beside it
export const Playground: Story = { args: { scroll: false } };

// Scrolls sideways on a narrow screen instead of stacking
export const Scroll: Story = {
  args: { scroll: true },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
};
