import type { BaseProps } from './types';

export const dataIds = ({ testId, trackingId }: BaseProps) => ({
  'data-testid': testId,
  'data-track-id': trackingId,
});

/** Derive a child id from a parent: childId('signup-email', 'input') => 'signup-email__input' */
export const childId = (parent: string | undefined, part: string) =>
  parent ? `${parent}__${part}` : undefined;
