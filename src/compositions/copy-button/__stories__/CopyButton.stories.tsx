import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Stack } from '../../../base/stack';
import { Text } from '../../../base/text';
import { CopyButton } from '../CopyButton';

const meta = {
  title: 'Compositions/CopyButton',
  component: CopyButton,
  args: { value: 'pnpm add @kiui/react', copiedLabel: 'Copied', children: 'Copy' },
  argTypes: { children: { control: 'text' } },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { variant: 'outline', size: 'sm' } };

// Only the icon changes. Its name stays, and the Status beside it announces "Copied"
export const IconOnly: Story = {
  name: 'Icon only',
  parameters: { controls: { disable: true } },
  render: () => (
    <CopyButton
      value="pnpm add @kiui/react"
      copiedLabel="Copied"
      variant="ghost"
      color="primary"
      size="sm"
      className="w-8 px-0"
      aria-label="Copy the install command"
    />
  ),
};

const RefusedDemo = () => {
  const [error, setError] = useState('');
  return (
    <Stack gap="sm" align="start">
      <CopyButton
        value="pnpm add @kiui/react"
        copiedLabel="Copied"
        variant="outline"
        size="sm"
        onClick={() => setError('')}
        onCopyError={() => setError('Copying failed. Select the text and copy it yourself.')}
      >
        Copy
      </CopyButton>
      <Text size="caption" color="danger" role="alert">{error}</Text>
    </Stack>
  );
};

// Block clipboard access for this site in the browser's settings to see this. It never says "Copied"
export const WhenCopyingFails: Story = {
  name: 'When copying fails',
  parameters: { controls: { disable: true } },
  render: () => <RefusedDemo />,
};
