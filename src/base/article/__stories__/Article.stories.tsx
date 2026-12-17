import type { Meta, StoryObj } from '@storybook/react-vite';
import { Article } from '../Article';

const meta = {
  title: 'Base/Article',
  component: Article,
  args: { 'aria-labelledby': 'lake-map' },
} satisfies Meta<typeof Article>;

export default meta;
type Story = StoryObj<typeof meta>;

// Content that makes sense on its own, such as a post or a project. Put a Card in it to give it a look
export const Playground: Story = {
  render: (args) => (
    <Article {...args}>
      <h2 id="lake-map">Lake map</h2>
      <p>A map of the lake, drawn from survey data.</p>
    </Article>
  ),
};
