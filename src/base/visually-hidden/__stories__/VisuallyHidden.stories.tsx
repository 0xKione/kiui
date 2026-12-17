import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link } from '../../link';
import { VisuallyHidden } from '../VisuallyHidden';

const meta = {
  title: 'Base/VisuallyHidden',
  component: VisuallyHidden,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof VisuallyHidden>;

export default meta;
type Story = StoryObj<typeof meta>;

// Press Tab to see it
export const SkipLink: Story = {
  name: 'Skip link',
  render: () => (
    <div>
      <VisuallyHidden focusable><Link href="#main">Skip to content</Link></VisuallyHidden>
      <div id="main">The page</div>
    </div>
  ),
};
