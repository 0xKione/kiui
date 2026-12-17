import type { Meta, StoryObj } from '@storybook/react-vite';
import { NavList, NavListGroup, NavListLink } from '../NavList';

const meta = {
  title: 'Compositions/NavList',
  component: NavList,
  args: { 'aria-label': 'Docs' },
} satisfies Meta<typeof NavList>;

export default meta;
type Story = StoryObj<typeof meta>;

// The current page has aria-current="page", and its group starts open
export const Playground: Story = {
  render: (args) => (
    <NavList {...args} className="w-64">
      <NavListLink href="#home">Home</NavListLink>
      <NavListLink href="#install">Install</NavListLink>
      <NavListGroup label="Guides" open>
        <NavListLink href="#forms" aria-current="page">Forms</NavListLink>
        <NavListLink href="#theme">Theme</NavListLink>
        <NavListGroup label="Advanced">
          <NavListLink href="#tracking">Tracking</NavListLink>
          <NavListLink href="#server">Server components</NavListLink>
        </NavListGroup>
      </NavListGroup>
      <NavListGroup label="Components">
        <NavListLink href="#button">Button</NavListLink>
        <NavListLink href="#menu">Menu</NavListLink>
      </NavListGroup>
    </NavList>
  ),
};
