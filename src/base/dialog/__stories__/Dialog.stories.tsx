import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { Button } from '../../button';
import { Form } from '../../form';
import { Input } from '../../input';
import { Label } from '../../label';
import { Stack } from '../../stack';
import { Text } from '../../text';
import { Dialog, type DialogProps } from '../Dialog';
import type { DialogSize } from '../variants';

const sizes: DialogSize[] = ['sm', 'md', 'lg'];

type DemoProps = Pick<DialogProps, 'size' | 'closeOnBackdropClick'> & { children?: React.ReactNode };

const Demo = ({ children, ...props }: DemoProps) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open {props.size}</Button>
      <Dialog {...props} aria-label="Settings" open={open} onClose={() => setOpen(false)}>
        <Stack>
          <Text level={2} size="title">Settings</Text>
          {children ?? <Text>Press Escape or click outside to close it.</Text>}
          <Button onClick={() => setOpen(false)}>Done</Button>
        </Stack>
      </Dialog>
    </>
  );
};

const meta = {
  title: 'Base/Dialog',
  component: Demo,
  argTypes: {
    size: { control: 'select', options: sizes },
    closeOnBackdropClick: { control: 'boolean' },
    children: { control: false },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'md', closeOnBackdropClick: true } };

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => <div className="flex gap-3">{sizes.map((size) => <Demo key={size} size={size} />)}</div>,
};

const FormDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit name</Button>
      <Dialog aria-labelledby="edit-name" open={open} onClose={() => setOpen(false)}>
        <Form
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
        >
          <Stack>
            <Text id="edit-name" level={2} size="title">Edit name</Text>
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue="Select this text, and let go outside" />
            <Button type="submit">Save</Button>
          </Stack>
        </Form>
      </Dialog>
    </>
  );
};

// Select the text by dragging past the dialog's edge. It stays open
export const WithForm: Story = {
  name: 'With a form',
  parameters: { controls: { disable: true } },
  render: () => <FormDemo />,
};

// The page behind doesn't scroll, and the dialog does
export const LongContent: Story = {
  name: 'Long content',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="h-[200vh]">
      <Demo size="sm">{Array.from({ length: 30 }, (_, index) => <Text key={index}>Paragraph {index + 1}</Text>)}</Demo>
    </div>
  ),
};

const RefDemo = () => {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button onClick={() => ref.current?.showModal()}>Open by ref</Button>
      <Dialog ref={ref} aria-label="Opened by ref">
        <Button onClick={() => ref.current?.close()}>Close</Button>
      </Dialog>
    </>
  );
};

export const ByRef: Story = {
  name: 'By ref',
  parameters: { controls: { disable: true } },
  render: () => <RefDemo />,
};
