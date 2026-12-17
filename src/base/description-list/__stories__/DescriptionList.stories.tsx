import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack } from '../../stack';
import {
  DescriptionDetails, DescriptionList, DescriptionTerm, type DescriptionListDirection, type DescriptionListGap,
} from '../DescriptionList';

const directions: DescriptionListDirection[] = ['column', 'row'];
const gaps: DescriptionListGap[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];

const details = [['Role', 'Design and code'], ['Year', '2026'], ['Built with', 'React and Tailwind']];

const pairs = details.map(([term, value]) => (
  <Stack key={term} gap="none">
    <DescriptionTerm>{term}</DescriptionTerm>
    <DescriptionDetails>{value}</DescriptionDetails>
  </Stack>
));

const meta = {
  title: 'Base/DescriptionList',
  component: DescriptionList,
  subcomponents: { DescriptionTerm, DescriptionDetails },
  args: { children: pairs },
  argTypes: {
    direction: { control: 'select', options: directions },
    gap: { control: 'select', options: gaps },
    children: { control: false },
  },
} satisfies Meta<typeof DescriptionList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { direction: 'column', gap: 'md' } };

// Wraps onto more lines on a narrow screen
export const Row: Story = { args: { direction: 'row', gap: 'xl' } };
