// src/compositions/code-block/CodeBlock.tsx: a block of code, with an optional title, actions and line numbers
import { useId } from 'react';
import { Box } from '../../base/box';
import { Code, Pre } from '../../base/code';
import { Stack, type StackProps } from '../../base/stack';
import { Text } from '../../base/text';
import { childId, cn } from '../../core';

export type CodeBlockProps = Omit<StackProps, 'title' | 'children' | 'direction' | 'gap' | 'align' | 'padding'> & {
  /** The code as plain text. It's shown when there are no children, and gives the line count */
  code: string;
  /** Colored code, such as a highlighter's output, with the same lines as `code` */
  children?: React.ReactNode;
  /** Shown above the code, such as a file name and its icon. It names the block for screen readers too */
  title?: React.ReactNode;
  /** Beside the title, such as a CopyButton */
  actions?: React.ReactNode;
  /** A column of numbers that screen readers skip, and that isn't copied with the code */
  lineNumbers?: boolean;
};

/** Lines in the code. One newline at the end doesn't start another */
const countLines = (code: string) => code.replace(/\r?\n$/, '').split(/\r?\n/).length;

/** Test IDs `<testId>__header`, `__title`, `__lines`, and `__code`, which is the Pre */
export const CodeBlock = ({
  code, children, title, actions, lineNumbers, id, className, testId, ...rest
}: CodeBlockProps) => {
  const autoId = useId();
  const titleId = `${id ?? autoId}-title`;
  const hasTitle = Boolean(title);
  const hasActions = actions !== undefined && actions !== null && actions !== false;
  return (
    <Stack
      id={id}
      gap="none"
      // A pre can't have a name without a role
      role={hasTitle ? 'region' : undefined}
      aria-labelledby={hasTitle ? titleId : undefined}
      className={cn('rounded-md bg-surface-sunken', className)}
      testId={testId}
      {...rest}
    >
      {(hasTitle || hasActions) && (
        <Stack
          direction="row"
          gap="sm"
          align="center"
          className="min-h-11 border-b border-border px-4 py-1.5"
          testId={childId(testId, 'header')}
        >
          {hasTitle && (
            <Text id={titleId} size="caption" weight="medium" className="truncate" testId={childId(testId, 'title')}>
              {title}
            </Text>
          )}
          {hasActions && <Stack direction="row" gap="xs" align="center" className="ms-auto">{actions}</Stack>}
        </Stack>
      )}
      <Stack direction="row" gap="none" align="start">
        {lineNumbers && (
          <Box
            aria-hidden
            // Pre's padding, font and line height, so each number sits beside its line
            className="py-4 ps-4 pe-1 text-end font-mono text-sm whitespace-pre text-secondary select-none"
            testId={childId(testId, 'lines')}
          >
            {Array.from({ length: countLines(code) }, (_, index) => index + 1).join('\n')}
          </Box>
        )}
        <Pre
          // The focus ring goes inside, because a scrolling parent, such as ModalDialogBody, would cut it off
          className={cn('min-w-0 flex-1 rounded-none bg-transparent focus-visible:-outline-offset-2', lineNumbers && 'ps-3')}
          testId={childId(testId, 'code')}
        >
          <Code>{children ?? code}</Code>
        </Pre>
      </Stack>
    </Stack>
  );
};
