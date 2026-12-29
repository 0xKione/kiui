import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon } from '../../../base/icon';
import { CopyButton } from '../../copy-button';
import { CodeBlock } from '../CodeBlock';

const source = `import { Button } from '@kiui/react/button';

export const Save = () => (
  <Button onClick={() => save({ draft: false, notify: true, reason: 'A line long enough to scroll sideways' })}>
    Save
  </Button>
);
`;

const meta = {
  title: 'Compositions/CodeBlock',
  component: CodeBlock,
  args: { code: source, title: 'Save.tsx', lineNumbers: true },
  argTypes: { title: { control: 'text' }, lineNumbers: { control: 'boolean' } },
  decorators: [(Story) => <div className="max-w-xl"><Story /></div>],
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

// Select all and copy: the line numbers stay out of it
export const Playground: Story = {
  args: { actions: <CopyButton value={source} copiedLabel="Copied" size="sm" variant="ghost">Copy</CopyButton> },
};

export const Plain: Story = { args: { title: undefined, lineNumbers: false, code: 'pnpm add @kiui/react' } };

// The icon has no name, so the block is still named after the file
export const TitleWithAnIcon: Story = {
  name: 'Title with an icon',
  args: { title: <><Icon type="file" color="brand-tertiary" /> Save.tsx</> },
  argTypes: { title: { control: false } },
};

// A highlighter's output goes in children. code still gives the line count and the text to copy
export const Colored: Story = {
  args: { code: 'const answer = 42;\n', title: undefined },
  render: (args) => (
    <CodeBlock {...args}>
      <span className="text-brand-primary">const</span> answer = <span className="text-confirm">42</span>;
    </CodeBlock>
  ),
};
