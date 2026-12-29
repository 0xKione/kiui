import type { Meta, StoryObj } from '@storybook/react-vite';
import { Section } from '../Section';

const meta = {
  title: 'Base/Section',
  component: Section,
  args: { 'aria-labelledby': 'projects' },
} satisfies Meta<typeof Section>;

export default meta;
type Story = StoryObj<typeof meta>;

// A part of the page, named by its heading. Its spacing comes from className
export const Playground: Story = {
  render: (args) => (
    <Section {...args}>
      <h2 id="projects">Projects</h2>
      <p>Two maps and a compass.</p>
    </Section>
  ),
};
