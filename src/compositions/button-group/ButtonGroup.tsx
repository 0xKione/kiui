// src/compositions/button-group/ButtonGroup.tsx: related buttons, laid out together
import { Stack, type StackAlign, type StackDirection, type StackGap, type StackProps } from '../../base/stack';
import { cn } from '../../core';

export type ButtonGroupDirection = StackDirection;
export type ButtonGroupGap = StackGap;
export type ButtonGroupAlign = StackAlign;

export type ButtonGroupProps = Omit<StackProps, 'padding'>;

/** Pass `aria-label` or `aria-labelledby`, so screen readers can name the group */
export const ButtonGroup = ({
  direction = 'row', gap = 'sm', align = direction === 'row' ? 'center' : 'stretch', className, ...rest
}: ButtonGroupProps) => (
  <Stack
    role="group"
    direction={direction}
    gap={gap}
    align={align}
    className={cn('flex-wrap', className)}
    {...rest}
  />
);
