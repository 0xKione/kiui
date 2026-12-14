import type { Meta, StoryObj } from '@storybook/react-vite';
import { LuHeart, LuRocket, LuStar } from 'react-icons/lu';
import { Button, type ButtonVariant } from '../../button';
import { Link } from '../../link';
import { Text, type TextSize } from '../../text';
import { Icon, icons, type IconColor, type IconSize, type IconType } from '../Icon';

const types = Object.keys(icons) as IconType[];
const colors: IconColor[] = [
  'default', 'primary', 'secondary', 'tertiary', 'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'link',
  'confirm', 'warning', 'danger',
];
const sizes: IconSize[] = ['sm', 'md', 'lg'];
const buttonVariants: ButtonVariant[] = ['solid', 'outline', 'ghost', 'unstyled'];
const textSizes: TextSize[] = ['caption', 'body', 'subtitle', 'title', 'headline', 'display'];

const meta = {
  title: 'Base/Icon',
  component: Icon,
  args: { type: 'check' },
  argTypes: {
    type: { control: 'select', options: types },
    color: { control: 'select', options: colors },
    size: { control: 'select', options: sizes },
    icon: { control: false },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { type: 'check', color: 'default', size: 'lg' },
  argTypes: { title: { control: 'text' } },
};

// Every built-in icon, then every color and size
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-8">
      <div className="grid grid-cols-6 gap-4">
        {types.map((type) => (
          <div key={type} className="grid justify-items-center gap-2 text-sm">
            <Icon type={type} size="lg" />
            {type}
          </div>
        ))}
      </div>
      <div className="flex gap-6">
        {colors.map((color) => (
          <div key={color} className="grid justify-items-center gap-2 text-sm">
            <Icon type="success" color={color} size="lg" />
            {color}
          </div>
        ))}
      </div>
      <div className="flex items-end gap-6">
        {sizes.map((size) => (
          <div key={size} className="grid justify-items-center gap-2 text-sm">
            <Icon type="success" size={size} />
            {size}
          </div>
        ))}
      </div>
    </div>
  ),
};

// With no color or size, an icon takes both from the component around it
export const Inherited: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-6">
      <div className="flex gap-3">
        {buttonVariants.map((variant) => (
          <Button key={variant} variant={variant}>
            <Icon type="trash" /> {variant}
          </Button>
        ))}
      </div>
      <div className="flex gap-3">
        <Link href="#docs">
          Docs <Icon type="external-link" />
        </Link>
        <Text color="danger">
          <Icon type="error" /> Payment failed
        </Text>
      </div>
      <div className="grid gap-2">
        {textSizes.map((size) => (
          <Text key={size} size={size}>
            <Icon type="info" /> {size}
          </Text>
        ))}
      </div>
    </div>
  ),
};

// The button needs the name here, because the icon inside it is hidden from screen readers
export const IconOnlyButton: Story = {
  name: 'Icon-only button',
  parameters: { controls: { disable: true } },
  render: () => (
    <Button variant="ghost" color="primary" size="md" aria-label="Close">
      <Icon type="close" />
    </Button>
  ),
};

export const FromReactIcons: Story = {
  name: 'From react-icons',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex gap-4">
      <Icon icon={LuRocket} size="lg" />
      <Icon icon={LuHeart} size="lg" color="danger" />
      <Icon icon={LuStar} size="lg" color="warning" />
    </div>
  ),
};
