import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text, type TextLevel, type TextSize, type TextColor, type TextFamily, type TextWeight } from '../Text';

const sizes: TextSize[] = ['caption', 'body', 'subtitle', 'title', 'headline', 'display'];
const colors: TextColor[] = [
  'default', 'primary', 'secondary', 'tertiary', 'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'link',
  'confirm', 'warning', 'danger',
];
const families: TextFamily[] = ['sans', 'mono'];
const weights: TextWeight[] = ['normal', 'medium', 'semibold', 'bold'];
const levels: TextLevel[] = [1, 2, 3, 4, 5, 6];

const meta = {
  title: 'Base/Text',
  component: Text,
  args: { children: 'The quick brown fox' },
  argTypes: {
    size: { control: 'select', options: sizes },
    color: { control: 'select', options: colors },
    family: { control: 'select', options: families },
    weight: { control: 'select', options: weights },
    level: { control: 'select', options: levels },
    asChild: { control: false },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

// size and weight start unset, so changing level shows that heading's defaults
export const Playground: Story = {
  args: { color: 'default' },
  argTypes: { children: { control: 'text' } },
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-6">
      <div className="grid gap-2">
        {sizes.map((size) => (
          <Text key={size} size={size}>
            {size}
          </Text>
        ))}
      </div>
      <div className="grid gap-2">
        {colors.map((color) => (
          <Text key={color} color={color}>
            {color}
          </Text>
        ))}
      </div>
      <div className="grid gap-2">
        {families.map((family) => (
          <Text key={family} family={family}>
            {family}
          </Text>
        ))}
      </div>
      <div className="grid gap-2">
        {weights.map((weight) => (
          <Text key={weight} weight={weight}>
            {weight}
          </Text>
        ))}
      </div>
    </div>
  ),
};

export const Headings: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-3">
      {levels.map((level) => (
        <Text key={level} level={level}>
          Heading level {level}
        </Text>
      ))}
      <Text>Body text, to compare with levels 5 and 6</Text>
    </div>
  ),
};

export const AsChild: Story = {
  name: 'As child',
  parameters: { controls: { disable: true } },
  render: () => (
    <Text asChild color="secondary">
      <span>Rendered as a span</span>
    </Text>
  ),
};
