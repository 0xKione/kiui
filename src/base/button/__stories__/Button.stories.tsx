import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment } from 'react';
import { Stack } from '../../stack';
import { Button, type ButtonColor, type ButtonSize, type ButtonVariant } from '../Button';

// Listed explicitly so the controls don't depend on docgen reading the union through VariantProps
const variants: ButtonVariant[] = ['solid', 'outline', 'ghost', 'unstyled'];
const colors: ButtonColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const shapes: ButtonVariant[] = ['solid', 'outline', 'ghost']; // the ones color applies to
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];

const meta = {
  title: 'Base/Button',
  component: Button,
  args: { children: 'Save' },
  argTypes: {
    variant: { control: 'select', options: variants },
    color: { control: 'select', options: colors },
    size: { control: 'select', options: sizes },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

// Every prop as a live control: change the variant, color, size, disabled state and label
export const Playground: Story = {
  args: { variant: 'solid', color: 'brand-primary', size: 'md', disabled: false, children: 'Button' },
  argTypes: {
    disabled: { control: 'boolean' },
    children: { control: 'text' },
  },
};

// One row per color: each variant, then each one disabled, so hover can be checked side by side. A disabled one ignores the pointer
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid grid-cols-[repeat(7,max-content)] items-center gap-x-6 gap-y-3">
      <span />
      {[false, true].flatMap((disabled) =>
        shapes.map((variant) => (
          <span key={`${variant}-${disabled}`} className="text-sm text-secondary">
            {disabled ? `${variant}, disabled` : variant}
          </span>
        )),
      )}
      {colors.map((color) => (
        <Fragment key={color}>
          <span className="text-sm text-secondary">{color}</span>
          {[false, true].flatMap((disabled) =>
            shapes.map((variant) => (
              <Button key={`${variant}-${disabled}`} variant={variant} color={color} disabled={disabled}>
                {color}
              </Button>
            )),
          )}
        </Fragment>
      ))}
    </div>
  ),
};

export const Solid: Story = { args: { variant: 'solid' } };
export const Outline: Story = { args: { variant: 'outline' } };
export const Ghost: Story = { args: { variant: 'ghost' } };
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

// A caller's own hover: class replaces KiUI's
export const CustomColors: Story = {
  name: 'Custom colors',
  args: { className: 'bg-confirm hover:bg-confirm-hover' },
};

// className positions it: the button itself, or the label inside a stretched one
export const Positioning: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-80 gap-6">
      <Stack gap="sm" className="border border-border">
        <Button>Save (no className)</Button>
        <Button className="self-start">self-start</Button>
        <Button className="justify-start text-start">justify-start text-start</Button>
      </Stack>
      <Stack direction="row" align="center" className="border border-border">
        <Button>Save</Button>
        <Button className="ms-auto">ms-auto</Button>
      </Stack>
    </div>
  ),
};
