'use client';
// src/compositions/copy-button/CopyButton.tsx: copies text, shows that it did for two seconds, and tells screen readers
import { useEffect, useRef, useState } from 'react';
import { Button, type ButtonProps } from '../../base/button';
import { Icon } from '../../base/icon';
import { Status } from '../../base/status';
import { childId } from '../../core';

const SHOWN_FOR = 2000;

// Button's own value is HTML's, sent with a form. Here value is the text to copy
export type CopyButtonProps = Omit<ButtonProps, 'value' | 'children'> & {
  /** The text to copy */
  value: string;
  /** Shown and announced once the text is copied, such as "Copied". VoiceOver in Safari doesn't announce it */
  copiedLabel: string;
  /** Runs when the browser refuses. Without it, the error is reported like any uncaught one */
  onCopyError?: (error: unknown) => void;
} & (
    | { children: React.ReactNode }
    // Only the icon shows, so it needs a name
    | { children?: never; 'aria-label': string }
  );

/** Copies once the browser allows it. Pages served over plain http have no clipboard */
const writeText = async (value: string) => {
  // Undefined on plain http, whatever its type says
  if (!navigator.clipboard) {
    throw new Error('No clipboard: the browser only allows one on https pages');
  }
  await navigator.clipboard.writeText(value);
};

export const CopyButton = ({
  value, copiedLabel, onCopyError, onClick, testId, children, ...rest
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);
  const [copies, setCopies] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await writeText(value);
    } catch (error) {
      // Never says "Copied" when it didn't
      if (onCopyError) {
        onCopyError(error);
      } else {
        reportError(error);
      }
      return;
    }
    setCopied(true);
    setCopies((count) => count + 1);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), SHOWN_FOR);
  };

  return (
    <>
      <Button
        testId={testId}
        {...rest}
        onClick={(event) => {
          onClick?.(event);
          void copy();
        }}
      >
        <Icon type={copied ? 'check' : 'copy'} />
        {children !== undefined && (copied ? copiedLabel : children)}
      </Button>
      {/* Rendered empty first, so the message is read when it appears */}
      {/* Every other copy ends in a no-break space, so copying again while it shows changes the message, and it's read again */}
      <Status testId={childId(testId, 'status')}>{copied ? `${copiedLabel}${copies % 2 ? '' : '\u00A0'}` : ''}</Status>
    </>
  );
};
