'use client';
// src/compositions/modal-dialog/ModalDialog.tsx: a Dialog with a header, a body that scrolls, and a footer.
// People using a screen reader on a phone have no Escape key, so the header's close button is their way out
import { createContext, use, useId } from 'react';
import { Box, type BoxProps } from '../../base/box';
import { Button } from '../../base/button';
import { Dialog, type DialogProps } from '../../base/dialog';
import { Icon } from '../../base/icon';
import { Stack, type StackProps } from '../../base/stack';
import { Text, type TextLevel } from '../../base/text';
import { childId, cn, focusWhenDialogOpens, type AccessibleName, type DistributiveOmit } from '../../core';
import { modalDialogBodyVariants, modalDialogFooterVariants, modalDialogHeaderVariants, modalDialogVariants } from './variants';

/** The ID ModalDialog names itself after, for ModalDialogHeader's heading. Context wires IDs, and closest() closes */
const ModalDialogTitleContext = createContext<string | undefined>(undefined);

export type ModalDialogProps = DistributiveOmit<DialogProps, keyof AccessibleName> & {
  /** Only without a ModalDialogHeader, which names the dialog otherwise */
  'aria-label'?: string;
  'aria-labelledby'?: string;
};

/**
 * Dialog's props. Put a ModalDialogHeader, a ModalDialogBody and a ModalDialogFooter in it, in that order. Only the body scrolls.
 * The test ID goes on the dialog, and each part takes its own
 */
export const ModalDialog = ({
  id, 'aria-label': label, 'aria-labelledby': labelledBy, className, children, ...rest
}: ModalDialogProps) => {
  const autoId = useId();
  const titleId = `${id ?? autoId}-title`;
  const name: AccessibleName = label ? { 'aria-label': label, 'aria-labelledby': labelledBy } : { 'aria-labelledby': labelledBy ?? titleId };
  return (
    <Dialog id={id} {...name} className={cn(modalDialogVariants(), className)} {...rest}>
      <ModalDialogTitleContext value={titleId}>{children}</ModalDialogTitleContext>
    </Dialog>
  );
};

// The parts set their own padding, so a padding prop would do nothing. The header holds only its title and button
export type ModalDialogHeaderProps = Omit<StackProps, 'direction' | 'padding' | 'children' | 'title'> & {
  /** 2 by default. Changes the heading, not its size */
  level?: TextLevel;
  /** The close button's name for screen readers, such as "Close" */
  closeLabel: string;
  /** Names the ModalDialog. Text, or a node such as an icon and a file name */
  title: React.ReactNode;
};

/**
 * The title and a close button. The title takes focus when the dialog opens, so screen readers read the dialog's name
 * before the button's. Its test ID's parts are `<testId>__title` and `<testId>__close`
 */
export const ModalDialogHeader = ({
  level = 2, closeLabel, title, gap = 'sm', align = 'center', className, testId, ...rest
}: ModalDialogHeaderProps) => {
  const titleId = use(ModalDialogTitleContext);
  return (
    <Stack
      direction="row"
      gap={gap}
      align={align}
      className={cn(modalDialogHeaderVariants(), className)}
      testId={testId}
      {...rest}
    >
      <Text
        ref={focusWhenDialogOpens}
        id={titleId}
        tabIndex={-1}
        level={level}
        size="title"
        className="outline-none"
        testId={childId(testId, 'title')}
      >
        {title}
      </Text>
      <Button
        variant="ghost"
        color="primary"
        // 44px square, for touch. A ghost Button has no size of its own
        className="size-11 shrink-0"
        aria-label={closeLabel}
        testId={childId(testId, 'close')}
        // The dialog's own onClose then runs, as it does for Escape
        onClick={(event) => event.currentTarget.closest('dialog')?.close()}
      >
        <Icon type="close" size="md" />
      </Button>
    </Stack>
  );
};

export type ModalDialogBodyProps = Omit<BoxProps, 'padding'>;

/** Scrolls when the content is taller than the screen, while the header and footer stay put */
export const ModalDialogBody = ({ className, ...rest }: ModalDialogBodyProps) => (
  <Box className={cn(modalDialogBodyVariants(), className)} {...rest} />
);

export type ModalDialogFooterProps = Omit<StackProps, 'direction' | 'padding'>;

/** A row at the end, for actions such as Cancel and Save. It wraps on narrow screens */
export const ModalDialogFooter = ({ gap = 'sm', align = 'center', className, ...rest }: ModalDialogFooterProps) => (
  <Stack direction="row" wrap gap={gap} align={align} className={cn(modalDialogFooterVariants(), className)} {...rest} />
);
