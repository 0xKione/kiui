// src/compositions/clickable-text/ClickableText.tsx: an action that reads as text
import { Button, type ButtonColor, type ButtonProps } from '../../base/button';
import { textVariants, type TextSize, type TextVariants, type TextWeight } from '../../base/text';
import { cn } from '../../core';

export type ClickableTextColor = ButtonColor;
export type ClickableTextSize = TextSize;
export type ClickableTextWeight = TextWeight;

/** `size` is Text's, not Button's. Leave it out and the text matches the size around it */
export type ClickableTextProps = Omit<ButtonProps, 'variant' | 'size'> & Omit<TextVariants, 'color'>;

/**
 * An action that reads as text. Keep the label short inside a sentence: a button wraps as a block,
 * so a long one breaks onto its own lines
 */
export const ClickableText = ({ size = null, weight = 'medium', className, ...rest }: ClickableTextProps) => (
  <Button
    variant="ghost"
    className={cn(
      // null adds no text size, so the text inherits
      textVariants({ size, weight }),
      'underline-offset-4 hover:underline disabled:hover:no-underline aria-disabled:hover:no-underline',
      className,
    )}
    {...rest}
  />
);
