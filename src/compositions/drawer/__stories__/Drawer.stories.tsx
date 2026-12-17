import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../../../base/button';
import { Icon } from '../../../base/icon';
import { NavList, NavListGroup, NavListLink } from '../../nav-list';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader, type DrawerSide } from '..';

const sides: DrawerSide[] = ['start', 'end'];

const meta = {
  title: 'Compositions/Drawer',
  component: Drawer,
  subcomponents: { DrawerHeader, DrawerBody, DrawerFooter },
  args: { side: 'start', closeOnBackdropClick: true },
  argTypes: {
    side: { control: 'select', options: sides },
    closeOnBackdropClick: { control: 'boolean' },
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

const SiteMenu = ({ side, closeOnBackdropClick, groups = 1 }: { side?: DrawerSide; closeOnBackdropClick?: boolean; groups?: number }) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="outline" color="primary" onClick={() => setOpen(true)}>
        <Icon type="menu" size="md" /> Menu
      </Button>
      <Drawer side={side} closeOnBackdropClick={closeOnBackdropClick} open={open} onClose={close}>
        <DrawerHeader title="Menu" closeLabel="Close menu" />
        <DrawerBody>
          <NavList aria-label="Main">
            {/* A router link would close the drawer here, as the page changes */}
            <NavListLink href="#home" aria-current="page" onClick={close}>Home</NavListLink>
            <NavListLink href="#projects" onClick={close}>Projects</NavListLink>
            {Array.from({ length: groups }, (_, group) => (
              <NavListGroup key={group} label={`Guides ${group + 1}`} open>
                {['Forms', 'Theme', 'Tracking', 'Server components'].map((page) => (
                  <NavListLink key={page} href={`#${page}-${group}`} onClick={close}>{page}</NavListLink>
                ))}
              </NavListGroup>
            ))}
          </NavList>
        </DrawerBody>
        <DrawerFooter>
          <Button variant="outline" onClick={close}>Sign out</Button>
        </DrawerFooter>
      </Drawer>
    </>
  );
};

// Slides in from the start side, or the end with side="end". It stays still for people who ask for less motion
export const Playground: Story = {
  render: (args) => <SiteMenu side={args.side ?? undefined} closeOnBackdropClick={args.closeOnBackdropClick} />,
};

// Only the body scrolls. The header and footer stay in view
export const LongContent: Story = {
  name: 'Long content',
  render: (args) => <SiteMenu side={args.side ?? undefined} closeOnBackdropClick={args.closeOnBackdropClick} groups={6} />,
};

// On a right-to-left page, start is the right side, and the drawer slides in from there
export const RightToLeft: Story = {
  name: 'Right to left',
  render: (args) => (
    <div dir="rtl">
      <SiteMenu side={args.side ?? undefined} closeOnBackdropClick={args.closeOnBackdropClick} />
    </div>
  ),
};
