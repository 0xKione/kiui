import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link } from '../../../base/link';
import { Stack } from '../../../base/stack';
import { Text } from '../../../base/text';
import {
  ClickableText, type ClickableTextColor, type ClickableTextSize, type ClickableTextWeight,
} from '../ClickableText';

const colors: ClickableTextColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const sizes: ClickableTextSize[] = ['caption', 'body', 'subtitle', 'title', 'headline', 'display'];
const weights: ClickableTextWeight[] = ['normal', 'medium', 'semibold', 'bold'];

const meta = {
  title: 'Compositions/ClickableText',
  component: ClickableText,
  args: { children: 'Resend code' },
  argTypes: {
    color: { control: 'select', options: colors },
    size: { control: 'select', options: sizes },
    weight: { control: 'select', options: weights },
  },
} satisfies Meta<typeof ClickableText>;

export default meta;
type Story = StoryObj<typeof meta>;

// size starts unset, so the text inherits
export const Playground: Story = {
  args: { color: 'brand-primary', weight: 'medium', disabled: false },
  argTypes: {
    disabled: { control: 'boolean' },
    children: { control: 'text' },
  },
};

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-6">
      <div className="flex gap-6">
        {colors.map((color) => (
          <ClickableText key={color} color={color}>{color}</ClickableText>
        ))}
      </div>
      <div className="flex items-baseline gap-6">
        {sizes.map((size) => (
          <ClickableText key={size} size={size}>{size}</ClickableText>
        ))}
      </div>
      <div className="flex gap-6">
        {weights.map((weight) => (
          <ClickableText key={weight} weight={weight}>{weight}</ClickableText>
        ))}
      </div>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };

// It takes the size of the sentence, and sits on the same line as an inline Link.
// The last one shows why labels in a sentence should be short
export const InASentence: Story = {
  name: 'In a sentence',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack className="w-80">
      {(['caption', 'body'] as const).map((size) => (
        <Text key={size} size={size}>
          No code yet? <ClickableText>Resend it</ClickableText> or <Link href="#help">get help</Link>.
        </Text>
      ))}
      <Text>
        A long label wraps as a block:{' '}
        <ClickableText className="text-start">send the code again to the phone number on my account</ClickableText>.
      </Text>
    </Stack>
  ),
};

// className positions it: the button itself, or the label inside a stretched one
export const Positioning: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-80 gap-6">
      <Stack gap="sm" className="border border-border">
        <ClickableText>Resend (no className)</ClickableText>
        <ClickableText className="self-start">self-start</ClickableText>
        <ClickableText className="justify-start text-start">justify-start text-start</ClickableText>
      </Stack>
      <Stack direction="row" align="center" className="border border-border">
        <ClickableText>Resend</ClickableText>
        <ClickableText className="ms-auto">ms-auto</ClickableText>
      </Stack>
    </div>
  ),
};
