import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../../../base/button';
import { Dialog } from '../../../base/dialog';
import { Stack } from '../../../base/stack';
import { Text } from '../../../base/text';
import { DialogHeader } from '../DialogHeader';

const meta = {
  title: 'Compositions/DialogHeader',
  component: DialogHeader,
  args: { closeLabel: 'Close', children: 'Settings' },
  argTypes: { children: { control: 'text' } },
  decorators: [(Story) => <div className="w-96"><Story /></div>],
} satisfies Meta<typeof DialogHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const InDialogDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open settings</Button>
      <Dialog aria-labelledby="settings-title" open={open} onClose={() => setOpen(false)}>
        <Stack>
          <DialogHeader id="settings-title" closeLabel="Close settings">Settings</DialogHeader>
          <Text>The close button works like Escape, for people who have no Escape key.</Text>
        </Stack>
      </Dialog>
    </>
  );
};

export const InDialog: Story = {
  name: 'In a Dialog',
  parameters: { controls: { disable: true } },
  render: () => <InDialogDemo />,
};
