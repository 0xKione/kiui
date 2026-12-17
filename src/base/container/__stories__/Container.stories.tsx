import type { Meta, StoryObj } from '@storybook/react-vite';
import { Container, type ContainerSize } from '../Container';

const sizes: ContainerSize[] = ['sm', 'md', 'lg', 'xl', 'full'];

const meta = {
  title: 'Base/Container',
  component: Container,
  parameters: { layout: 'fullscreen' },
  args: { className: 'bg-muted', children: <div className="bg-background">Content</div> },
  argTypes: { size: { control: 'select', options: sizes }, children: { control: false } },
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'lg' } };

// The muted edges are the side padding, which grows with the window
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-3">
      {sizes.map((size) => (
        <Container key={size} size={size} className="bg-muted">
          <div className="bg-background">{size}</div>
        </Container>
      ))}
    </div>
  ),
};
