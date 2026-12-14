// src/compositions/card/Card.tsx: a bordered surface with an optional heading
import { Children } from 'react';
import { Box } from '../../base/box';
import { Stack, type StackPadding, type StackProps } from '../../base/stack';
import { Text, type TextLevel } from '../../base/text';
import { childId, cn } from '../../core';

export type CardPadding = StackPadding;
export type CardLevel = TextLevel;

export type CardProps = Omit<StackProps, 'title' | 'direction' | 'gap' | 'align'> & {
  /** Inline content only: it renders inside a heading */
  title?: React.ReactNode;
  /** Inline content only: it renders inside a paragraph */
  description?: React.ReactNode;
  /** The title's heading level. Changes the element, not the look */
  level?: CardLevel;
};

// Unlike a truthy check, keeps 0 and skips a list of only false or null
const hasContent = (node: React.ReactNode) => Children.toArray(node).some((child) => child !== '');

export const Card = ({
  title, description, level = 3, padding = 'md', className, testId, trackingId, children, ...rest
}: CardProps) => (
  <Stack
    padding={padding}
    className={cn('rounded-md border border-border bg-background text-primary', className)}
    testId={testId}
    trackingId={trackingId}
    {...rest}
  >
    {(hasContent(title) || hasContent(description)) && (
      <Stack gap="xs" testId={childId(testId, 'header')}>
        {hasContent(title) && (
          <Text level={level} size="subtitle" weight="semibold" testId={childId(testId, 'title')}>
            {title}
          </Text>
        )}
        {hasContent(description) && (
          <Text size="caption" color="secondary" testId={childId(testId, 'description')}>
            {description}
          </Text>
        )}
      </Stack>
    )}
    {hasContent(children) && <Box testId={childId(testId, 'body')}>{children}</Box>}
  </Stack>
);
