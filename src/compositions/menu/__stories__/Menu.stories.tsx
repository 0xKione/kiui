import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../../../base/button';
import { Dialog } from '../../../base/dialog';
import { Icon } from '../../../base/icon';
import { Input } from '../../../base/input';
import { Label } from '../../../base/label';
import { Stack } from '../../../base/stack';
import { Text } from '../../../base/text';
import { Menu, MenuItem, MenuLink } from '../Menu';

const meta = {
  title: 'Compositions/Menu',
  component: Menu,
  args: { trigger: <Button variant="outline">Options</Button>, children: null },
  argTypes: { trigger: { control: false }, children: { control: false } },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Menu {...args}>
      <MenuItem>Rename</MenuItem>
      <MenuItem>Duplicate</MenuItem>
      <MenuItem disabled>Move</MenuItem>
      <MenuLink href="#settings">Settings</MenuLink>
      <MenuItem color="danger">Delete</MenuItem>
    </Menu>
  ),
};

const CheckedDemo = () => {
  const [wrap, setWrap] = useState(true);
  const [numbers, setNumbers] = useState(false);
  return (
    <Menu trigger={<Button variant="outline">View</Button>}>
      <MenuItem checked={wrap} closeOnClick={false} onClick={() => setWrap(!wrap)}>Wrap lines</MenuItem>
      <MenuItem checked={numbers} closeOnClick={false} onClick={() => setNumbers(!numbers)}>Line numbers</MenuItem>
    </Menu>
  );
};

// They stay open, so you can change several
export const Checked: Story = {
  parameters: { controls: { disable: true } },
  render: () => <CheckedDemo />,
};

const InDialogDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit file</Button>
      <Dialog aria-labelledby="edit-file" open={open} onClose={() => setOpen(false)}>
        <Stack>
          <Stack direction="row" align="center" className="justify-between">
            <Text id="edit-file" level={2} size="title">Edit file</Text>
            <Menu trigger={<Button variant="ghost" color="primary" size="sm" aria-label="More"><Icon type="more" /></Button>}>
              <MenuItem>Rename</MenuItem>
              <MenuItem>Duplicate</MenuItem>
              <MenuItem color="danger">Delete</MenuItem>
            </Menu>
          </Stack>
          <Label htmlFor="file-name">Name</Label>
          <Input id="file-name" defaultValue="Button.tsx" />
          <Button onClick={() => setOpen(false)}>Done</Button>
        </Stack>
      </Dialog>
    </>
  );
};

// Escape, or a click outside the Dialog, closes only the menu. The next one closes the Dialog
export const InDialog: Story = {
  name: 'In a Dialog',
  parameters: { controls: { disable: true } },
  render: () => <InDialogDemo />,
};

const items = (count: number) =>
  Array.from({ length: count }, (_, index) => <MenuItem key={index}>Item {index + 1}</MenuItem>);

// Each opens away from the screen's edge
export const NearTheEdges: Story = {
  name: 'Near the edges',
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => (
    <div className="grid h-screen grid-cols-2 content-between p-2">
      {['Top left', 'Top right', 'Bottom left', 'Bottom right'].map((label, index) => (
        <div key={label} className={index % 2 ? 'justify-self-end' : ''}>
          <Menu trigger={<Button variant="outline">{label}</Button>}>{items(4)}</Menu>
        </div>
      ))}
    </div>
  ),
};

// Eight items show, with part of a ninth, and the rest scroll. Low on a short screen, it fits the space left
export const ManyItems: Story = {
  name: 'Many items',
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => (
    <div className="flex h-screen flex-col items-start justify-between p-2">
      <Menu trigger={<Button variant="outline">30 items, high</Button>}>{items(30)}</Menu>
      <Menu trigger={<Button variant="outline">30 items, low</Button>}>{items(30)}</Menu>
    </div>
  ),
};

// Each icon lines up beside its text. A long name goes in a span with truncate, so it ends in "…"
export const WithIcons: Story = {
  name: 'With icons',
  parameters: { controls: { disable: true } },
  render: () => (
    <Menu trigger={<Button variant="outline">Email</Button>}>
      <MenuItem><Icon type="copy" size="sm" />Copy address</MenuItem>
      <MenuLink href="#mail"><Icon type="mail" size="sm" />Open in your mail app</MenuLink>
      <MenuItem>
        <Icon type="folder" size="sm" />
        <span className="truncate">Move to the project you opened most recently</span>
      </MenuItem>
    </Menu>
  ),
};

// The menu is as wide as its button or its widest item, up to 320px, and a longer label is cut off
export const LongLabels: Story = {
  name: 'Long labels',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack direction="row" gap="xl">
      <Menu trigger={<Button variant="outline">A wide button for a short menu</Button>}>
        <MenuItem>Copy</MenuItem>
        <MenuItem>Paste</MenuItem>
      </Menu>
      <Menu trigger={<Button variant="outline">Long</Button>}>
        <MenuItem>Move to the project you opened most recently, and keep its history</MenuItem>
        <MenuItem checked>Keep the history of every file that moves with it</MenuItem>
        <MenuItem>Copy</MenuItem>
      </Menu>
    </Stack>
  ),
};
