import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon } from '../../icon';
import { Tag, type TagColor, type TagSize } from '../Tag';

const colors: TagColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const sizes: TagSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Base/Tag',
  component: Tag,
  args: { children: 'React' },
  argTypes: {
    color: { control: 'select', options: colors },
    size: { control: 'select', options: sizes },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { color: 'brand-primary', size: 'md' },
  argTypes: { children: { control: 'text' } },
};

// One row per size, every color in each
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-2">
          {colors.map((color) => (
            <Tag key={color} color={color} size={size}>{color}</Tag>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const WithIcon: Story = {
  name: 'With icon',
  parameters: { controls: { disable: true } },
  render: () => (
    <Tag color="confirm">
      <Icon type="check" /> Active
    </Tag>
  ),
};
