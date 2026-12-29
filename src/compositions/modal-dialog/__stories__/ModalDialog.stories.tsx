import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../../../base/button';
import { Icon } from '../../../base/icon';
import { Stack } from '../../../base/stack';
import { Text } from '../../../base/text';
import { ModalDialogBody, ModalDialogFooter, ModalDialogHeader, ModalDialog, type ModalDialogProps } from '../ModalDialog';

const meta = {
  title: 'Compositions/ModalDialog',
  component: ModalDialog,
  subcomponents: { ModalDialogHeader, ModalDialogBody, ModalDialogFooter },
  args: { size: 'md', closeOnBackdropClick: true },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    closeOnBackdropClick: { control: 'boolean' },
  },
} satisfies Meta<typeof ModalDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

type DemoProps = Pick<ModalDialogProps, 'size' | 'closeOnBackdropClick'> & {
  paragraphs?: number;
  header?: boolean;
  title?: React.ReactNode;
};

const Demo = ({ paragraphs = 1, header = true, title = 'Settings', ...props }: DemoProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open settings</Button>
      <ModalDialog {...props} aria-label={header ? undefined : 'Settings'} open={open} onClose={close}>
        {header && <ModalDialogHeader title={title} closeLabel="Close settings" />}
        <ModalDialogBody>
          <Stack gap="sm">
            {Array.from({ length: paragraphs }, (_, index) => (
              <Text key={index}>
                Paragraph {index + 1}. The close button works like Escape, for people who have no Escape key.
              </Text>
            ))}
          </Stack>
        </ModalDialogBody>
        <ModalDialogFooter>
          <Button variant="outline" onClick={close}>Cancel</Button>
          <Button onClick={close}>Save</Button>
        </ModalDialogFooter>
      </ModalDialog>
    </>
  );
};

export const Playground: Story = { render: (args) => <Demo size={args.size} closeOnBackdropClick={args.closeOnBackdropClick} /> };

// Only the body scrolls. The header and footer stay in view
export const LongContent: Story = {
  name: 'Long content',
  render: (args) => <Demo size={args.size} closeOnBackdropClick={args.closeOnBackdropClick} paragraphs={40} />,
};

// The icon has no name, so the dialog is still named "Settings"
export const TitleWithAnIcon: Story = {
  name: 'Title with an icon',
  render: (args) => (
    <Demo
      size={args.size}
      closeOnBackdropClick={args.closeOnBackdropClick}
      title={<><Icon type="settings" /> Settings</>}
    />
  ),
};

// Without a ModalDialogHeader it needs an aria-label, and the footer's Cancel is the way out
export const WithoutAHeader: Story = {
  name: 'Without a header',
  render: (args) => <Demo size={args.size} closeOnBackdropClick={args.closeOnBackdropClick} header={false} />,
};
