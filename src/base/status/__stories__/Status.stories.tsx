import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../../button';
import { Stack } from '../../stack';
import { Status } from '../Status';

const Demo = ({ visible }: { visible?: boolean }) => {
  const [message, setMessage] = useState('');
  return (
    <Stack align="start">
      <Button onClick={() => setMessage((current) => (current ? '' : 'Copied to clipboard'))}>Copy</Button>
      <Status visible={visible}>{message}</Status>
    </Stack>
  );
};

const meta = {
  title: 'Base/Status',
  component: Demo,
  argTypes: { visible: { control: 'boolean' } },
} satisfies Meta<typeof Demo>;

export default meta;

// Turn on a screen reader and press the button. Without visible, the message is only read out
export const Playground: StoryObj<typeof meta> = { args: { visible: true } };
