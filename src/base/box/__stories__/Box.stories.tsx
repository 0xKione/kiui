import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box, type BoxPadding } from '../Box';

const paddings: BoxPadding[] = ['none', 'sm', 'md', 'lg', 'xl', '2xl'];

const meta = {
  title: 'Base/Box',
  component: Box,
  // Box has no look of its own, so the stories add a background that shows its padding
  args: { className: 'bg-muted', children: 'Content' },
  argTypes: { padding: { control: 'select', options: paddings } },
} satisfies Meta<typeof Box>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { padding: 'md' },
  argTypes: { children: { control: 'text' } },
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="grid justify-items-start gap-3">
      {paddings.map((padding) => (
        <Box key={padding} {...args} padding={padding}>
          {padding}
        </Box>
      ))}
    </div>
  ),
};
