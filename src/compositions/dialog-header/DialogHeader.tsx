'use client';
// src/compositions/dialog-header/DialogHeader.tsx: the title of a Dialog or a Drawer, with a button that closes it.
// People using a screen reader on a phone have no Escape key, so the button is their way out
import { Button } from '../../base/button';
import { Icon } from '../../base/icon';
import { Stack, type StackProps } from '../../base/stack';
import { Text, type TextLevel } from '../../base/text';
import { childId, cn } from '../../core';

export type DialogHeaderProps = Omit<StackProps, 'id' | 'direction' | 'children'> & {
  /** Goes on the heading. Name the Dialog after it with `aria-labelledby` */
  id?: string;
  /** 2 by default. Changes the heading, not its size */
  level?: TextLevel;
  /** The close button's name for screen readers, such as "Close" */
  closeLabel: string;
  /** The title */
  children: React.ReactNode;
};

export const DialogHeader = ({
  id, level = 2, closeLabel, gap = 'sm', align = 'center', className, testId, children, ...rest
}: DialogHeaderProps) => (
  <Stack
    direction="row"
    gap={gap}
    align={align}
    className={cn('justify-between', className)}
    testId={testId}
    {...rest}
  >
    <Text id={id} level={level} size="title" testId={childId(testId, 'title')}>{children}</Text>
    <Button
      variant="ghost"
      color="primary"
      // 32px square. A ghost Button has no size of its own, and WCAG asks for at least 24px
      size="sm"
      className="w-8 shrink-0 px-0"
      aria-label={closeLabel}
      testId={childId(testId, 'close')}
      // The dialog's own onClose then runs, as it does for Escape
      onClick={(event) => event.currentTarget.closest('dialog')?.close()}
    >
      <Icon type="close" size="md" />
    </Button>
  </Stack>
);
