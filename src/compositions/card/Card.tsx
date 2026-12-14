// src/compositions/card/Card.tsx: a bordered surface with an optional heading
import { Children } from 'react';
import { Box } from '../../base/box';
import { Stack, type StackPadding, type StackProps } from '../../base/stack';
import { Text } from '../../base/text';
import { childId, cn } from '../../core';

export type CardPadding = StackPadding;

export type CardProps = Omit<StackProps, 'title' | 'direction' | 'gap' | 'align'> & {
  /** Always a level 3 heading */
  title?: string;
  description?: string;
};

// Unlike a truthy check, keeps 0 and skips a list of only false or null
const hasContent = (node: React.ReactNode) => Children.toArray(node).some((child) => child !== '');

export const Card = ({
  title, description, padding = 'md', className, testId, trackingId, children, ...rest
}: CardProps) => (
  <Stack
    padding={padding}
    className={cn('rounded-md border border-border bg-background text-primary', className)}
    testId={testId}
    trackingId={trackingId}
    {...rest}
  >
    {(title || description) && (
      <Stack gap="xs" testId={childId(testId, 'header')}>
        {title && (
          <Text level={3} size="subtitle" weight="semibold" testId={childId(testId, 'title')}>
            {title}
          </Text>
        )}
        {description && (
          <Text size="caption" color="secondary" testId={childId(testId, 'description')}>
            {description}
          </Text>
        )}
      </Stack>
    )}
    {hasContent(children) && <Box testId={childId(testId, 'body')}>{children}</Box>}
  </Stack>
);
