import type { Meta, StoryObj } from '@storybook/react-vite';
import { List, ListItem, type ListGap, type ListVariant } from '../List';

const variants: ListVariant[] = ['bullet', 'number', 'plain'];
const gaps: ListGap[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];

const meta = {
  title: 'Base/List',
  component: List,
  argTypes: {
    variant: { control: 'select', options: variants },
    gap: { control: 'select', options: gaps },
  },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

const items = ['Install the package', 'Import the theme', 'Add a Button'].map((item) => (
  <ListItem key={item}>{item}</ListItem>
));

export const Playground: Story = { args: { variant: 'bullet', gap: 'xs' }, render: (args) => <List {...args}>{items}</List> };

// plain has no markers, and still reads as a list in Safari
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid grid-cols-3 gap-6">
      {variants.map((variant) => <List key={variant} variant={variant}>{items}</List>)}
    </div>
  ),
};
