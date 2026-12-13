import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '../Button';

// Listed explicitly so the controls don't depend on docgen reading the union through VariantProps
const variants: ButtonVariant[] = ['primary', 'secondary', 'ghost', 'danger', 'confirm', 'warning', 'info', 'unstyled'];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Base/Button',
  component: Button,
  args: { children: 'Save' },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

// Every prop as a live control: change the variant, size, disabled state and label
export const Playground: Story = {
  args: { variant: 'primary', size: 'md', disabled: false, children: 'Button' },
  argTypes: {
    disabled: { control: 'boolean' },
    children: { control: 'text' },
  },
};

// One row per variant: each size, then disabled, so hover and cursor can be checked side by side
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid grid-cols-[auto_repeat(4,max-content)] items-center gap-x-6 gap-y-3">
      <span />
      {[...sizes, 'disabled'].map((column) => (
        <span key={column} className="text-sm text-muted-foreground">
          {column}
        </span>
      ))}
      {variants.map((variant) => (
        <Fragment key={variant}>
          <span className="text-sm text-muted-foreground">{variant}</span>
          {sizes.map((size) => (
            <Button key={size} variant={variant} size={size}>
              {variant}
            </Button>
          ))}
          <Button variant={variant} disabled>
            {variant}
          </Button>
        </Fragment>
      ))}
    </div>
  ),
};

export const Primary: Story = { args: { variant: 'primary' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Ghost: Story = { args: { variant: 'ghost' } };
export const Danger: Story = { args: { variant: 'danger' } };
export const Confirm: Story = { args: { variant: 'confirm' } };
export const Warning: Story = { args: { variant: 'warning' } };
export const Info: Story = { args: { variant: 'info' } };
export const Unstyled: Story = { args: { variant: 'unstyled' } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      {sizes.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
