import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack } from '../../stack';
import { Text } from '../../text';
import { Disclosure, DisclosureSummary } from '../Disclosure';

const meta = {
  title: 'Base/Disclosure',
  component: Disclosure,
  subcomponents: { DisclosureSummary },
  args: {
    children: [
      <DisclosureSummary key="summary">What is KiUI?</DisclosureSummary>,
      <Text key="text">A React component library that stays close to HTML.</Text>,
    ],
  },
  argTypes: { open: { control: 'boolean' }, children: { control: false } },
} satisfies Meta<typeof Disclosure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

// The same name on each, so opening one closes the others
export const Accordion: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack>
      {['Install', 'Theme', 'Versions'].map((title) => (
        <Disclosure key={title} name="faq">
          <DisclosureSummary>{title}</DisclosureSummary>
          <Text>About {title.toLowerCase()}.</Text>
        </Disclosure>
      ))}
    </Stack>
  ),
};
