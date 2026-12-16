import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, type ButtonColor, type ButtonVariant } from '../../base/button';
import { Link } from '../../base/link';
import { Stack } from '../../base/stack';
import { Tag } from '../../base/tag';
import { Text } from '../../base/text';
import { Card } from '../../compositions/card';
import { FormInput } from '../../compositions/form-input';

const tones: ButtonColor[] = [
  'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
  'confirm', 'warning', 'danger',
];
const variants: ButtonVariant[] = ['solid', 'outline', 'ghost'];

const Tones = () => (
  <div className="grid gap-3">
    {tones.map((tone) => (
      <div key={tone} className="grid grid-cols-5 items-center gap-4">
        <Text color={tone}>{tone}</Text>
        <div><Tag color={tone}>{tone}</Tag></div>
        {variants.map((variant) => (
          <div key={variant}><Button variant={variant} color={tone} size="sm">{variant}</Button></div>
        ))}
      </div>
    ))}
  </div>
);

const ThemePage = () => (
  <Stack gap="lg">
    <Tones />
    <Card title="Surface" description="A Card, which uses bg-surface">
      <Stack>
        <Tones />
        <Text>Text with <Link href="#theme">a link</Link> in it</Text>
        <FormInput label="Email" name="email" required />
      </Stack>
    </Card>
    <div className="rounded-md border border-border bg-surface-raised p-4">
      <Stack>
        <Text weight="semibold">Raised</Text>
        <Tones />
      </Stack>
    </div>
    <div className="rounded-md bg-surface-sunken p-4">
      <Stack>
        <Text weight="semibold">Sunken</Text>
        <Tones />
      </Stack>
    </div>
  </Stack>
);

const meta = {
  title: 'Theme/Tokens',
  component: ThemePage,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof ThemePage>;

export default meta;

// Check this one in each theme, from the toolbar
export const AllTokens: StoryObj<typeof meta> = { name: 'All tokens' };
