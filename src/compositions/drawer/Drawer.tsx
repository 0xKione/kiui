'use client';
// src/compositions/drawer/Drawer.tsx: a modal panel against one side of the screen, such as a site's menu on a phone,
// with a header, a body that scrolls, and a footer
import { createContext, use, useId } from 'react';
import { Box, type BoxProps } from '../../base/box';
import { Button } from '../../base/button';
import { Dialog, type DialogProps } from '../../base/dialog';
import { Icon } from '../../base/icon';
import { Stack, type StackProps } from '../../base/stack';
import { Text, type TextLevel } from '../../base/text';
import { childId, cn, focusWhenDialogOpens, type AccessibleName, type DistributiveOmit } from '../../core';
import {
  drawerBodyVariants, drawerFooterVariants, drawerHeaderVariants, drawerVariants, type DrawerVariants,
} from './variants';

/** The ID Drawer names itself after, for DrawerHeader's heading. Context wires IDs, and closest() closes */
const DrawerTitleContext = createContext<string | undefined>(undefined);

export type DrawerProps = DistributiveOmit<DialogProps, keyof AccessibleName | 'size'> &
  DrawerVariants & {
    /** Only without a DrawerHeader, which names the drawer otherwise */
    'aria-label'?: string;
    'aria-labelledby'?: string;
  };

/**
 * Dialog's props, without `size`. `side` is `start` (default) or `end`, which follow the page's direction.
 * Put a DrawerHeader, a DrawerBody and a DrawerFooter in it, in that order. Only the body scrolls.
 * Close it when a link inside changes the page. The test ID goes on the dialog, and each part takes its own
 */
export const Drawer = ({
  id, side, 'aria-label': label, 'aria-labelledby': labelledBy, className, children, ...rest
}: DrawerProps) => {
  const autoId = useId();
  const titleId = `${id ?? autoId}-title`;
  const name: AccessibleName = label ? { 'aria-label': label, 'aria-labelledby': labelledBy } : { 'aria-labelledby': labelledBy ?? titleId };
  return (
    <Dialog id={id} {...name} className={cn(drawerVariants({ side }), className)} {...rest}>
      <DrawerTitleContext value={titleId}>{children}</DrawerTitleContext>
    </Dialog>
  );
};

// The parts set their own padding, so a padding prop would do nothing. The header holds only its title and button
export type DrawerHeaderProps = Omit<StackProps, 'direction' | 'padding' | 'children' | 'title'> & {
  /** 2 by default. Changes the heading, not its size */
  level?: TextLevel;
  /** The close button's name for screen readers, such as "Close menu" */
  closeLabel: string;
  /** Names the Drawer */
  title: string;
};

/**
 * The title and a close button. The title takes focus when the drawer opens, so screen readers read the drawer's name
 * before the button's. Its test ID's parts are `<testId>__title` and `<testId>__close`
 */
export const DrawerHeader = ({
  level = 2, closeLabel, title, gap = 'sm', align = 'center', className, testId, ...rest
}: DrawerHeaderProps) => {
  const titleId = use(DrawerTitleContext);
  return (
    <Stack
      direction="row"
      gap={gap}
      align={align}
      className={cn(drawerHeaderVariants(), className)}
      testId={testId}
      {...rest}
    >
      <Text
        ref={focusWhenDialogOpens}
        id={titleId}
        tabIndex={-1}
        level={level}
        size="subtitle"
        weight="semibold"
        className="outline-none"
        testId={childId(testId, 'title')}
      >
        {title}
      </Text>
      <Button
        variant="ghost"
        color="primary"
        // 44px square, for touch. A ghost Button has no size of its own. The focus ring goes inside, because the
        // Drawer's edge would cut it off
        className="size-11 shrink-0 focus-visible:-outline-offset-2"
        aria-label={closeLabel}
        testId={childId(testId, 'close')}
        // The drawer's own onClose then runs, as it does for Escape
        onClick={(event) => event.currentTarget.closest('dialog')?.close()}
      >
        <Icon type="close" size="md" />
      </Button>
    </Stack>
  );
};

export type DrawerBodyProps = Omit<BoxProps, 'padding'>;

/** Scrolls when the content is taller than the screen, while the header and footer stay put */
export const DrawerBody = ({ className, ...rest }: DrawerBodyProps) => (
  <Box className={cn(drawerBodyVariants(), className)} {...rest} />
);

export type DrawerFooterProps = Omit<StackProps, 'direction' | 'padding'>;

/** A row at the end, for actions. It wraps when they don't fit */
export const DrawerFooter = ({ gap = 'sm', align = 'center', className, ...rest }: DrawerFooterProps) => (
  <Stack direction="row" wrap gap={gap} align={align} className={cn(drawerFooterVariants(), className)} {...rest} />
);
