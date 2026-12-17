import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from '../../text';
import { Code, Pre } from '../Code';

const meta = {
  title: 'Base/Code',
  component: Code,
  subcomponents: { Pre },
  args: { children: 'pnpm build' },
} satisfies Meta<typeof Code>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { argTypes: { children: { control: 'text' } } };

export const InText: Story = {
  name: 'In text',
  parameters: { controls: { disable: true } },
  render: () => <Text>Run <Code>pnpm build</Code> before <Code>pnpm check:size</Code>.</Text>,
};

// Tab to it, then scroll with the arrow keys
export const Block: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Pre className="max-w-md">
      <Code>{`const greet = (name: string) => \`Hello, \${name}\`;

// A line that is much too long to fit, so the block scrolls sideways instead of stretching the page
greet('Ada');`}</Code>
    </Pre>
  ),
};
