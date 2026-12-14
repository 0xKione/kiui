import type { Meta, StoryObj } from '@storybook/react-vite';
import { Label, type LabelSize } from '../Label';

const sizes: LabelSize[] = ['caption', 'body', 'subtitle', 'title', 'headline', 'display'];

const meta = {
  title: 'Base/Label',
  component: Label,
  args: { children: 'Email' },
  argTypes: {
    size: { control: 'select', options: sizes },
    required: { control: 'boolean' },
  },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { size: 'body', required: false },
  argTypes: { children: { control: 'text' } },
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid grid-cols-[repeat(2,max-content)] items-baseline gap-x-6 gap-y-3">
      {sizes.flatMap((size) => [
        <Label key={size} size={size}>
          {size}
        </Label>,
        <Label key={`${size}-required`} size={size} required>
          {size} required
        </Label>,
      ])}
    </div>
  ),
};

// The marker is decoration; the input's own required is what screen readers announce
export const WithInput: Story = {
  name: 'With input',
  args: { required: true, htmlFor: 'email' },
  render: (args) => (
    <div className="grid max-w-xs gap-2">
      <Label {...args} />
      <input id="email" required={args.required} className="rounded-md border border-border px-3 py-2" />
    </div>
  ),
};
