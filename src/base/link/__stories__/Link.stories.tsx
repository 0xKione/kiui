import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link, type LinkColor, type LinkSize, type LinkVariant } from '../Link';

const textVariants: LinkVariant[] = ['inline', 'standalone'];
const buttonVariants: LinkVariant[] = ['solid', 'outline', 'ghost', 'unstyled'];
const colors: LinkColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const sizes: LinkSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Base/Link',
  component: Link,
  args: { href: '#pricing', children: 'See pricing' },
  argTypes: {
    variant: { control: 'select', options: [...textVariants, ...buttonVariants] },
    color: { control: 'select', options: colors },
    size: { control: 'select', options: sizes },
    href: { control: 'text' },
    'aria-disabled': { control: 'boolean' },
    asChild: { control: false },
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { variant: 'inline', color: 'brand-primary', size: 'md', 'aria-disabled': false },
  argTypes: { children: { control: 'text' } },
};

// One row per variant: enabled, then disabled, so hover can be checked side by side. A disabled one ignores the pointer
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid grid-cols-[repeat(2,max-content)] items-center gap-x-6 gap-y-3">
      {[...textVariants, ...buttonVariants].flatMap((variant) => [
        <Link key={variant} href="#pricing" variant={variant}>
          {variant}
        </Link>,
        <Link key={`${variant}-disabled`} href="#pricing" variant={variant} aria-disabled>
          {variant} disabled
        </Link>,
      ])}
    </div>
  ),
};

export const InText: Story = {
  name: 'In text',
  render: (args) => (
    <p>
      By continuing you agree to the <Link {...args}>terms of service</Link>.
    </p>
  ),
};

export const Disabled: Story = { args: { 'aria-disabled': true } };

// Any element that renders an <a> works, such as a router's Link
export const AsChild: Story = {
  name: 'As child',
  parameters: { controls: { disable: true } },
  render: () => (
    <Link asChild variant="solid">
      <a href="#pricing">See pricing</a>
    </Link>
  ),
};
