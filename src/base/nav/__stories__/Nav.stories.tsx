import type { Meta, StoryObj } from '@storybook/react-vite';
import { Nav } from '../Nav';

const meta = {
  title: 'Base/Nav',
  component: Nav,
  args: { 'aria-label': 'Main' },
} satisfies Meta<typeof Nav>;

export default meta;
type Story = StoryObj<typeof meta>;

// A landmark: screen readers list it, by its name, among the page's navigation
export const Playground: Story = {
  render: (args) => (
    <Nav {...args} className="flex gap-4">
      <a href="#home">Home</a>
      <a href="#projects">Projects</a>
      <a href="#about">About</a>
    </Nav>
  ),
};
