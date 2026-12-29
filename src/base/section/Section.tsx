// src/base/section/Section.tsx: a named part of a page, which screen readers can jump to
import { dataIds, type AccessibleName, type BaseProps } from '../../core';

export type SectionProps = Omit<React.ComponentProps<'section'>, keyof AccessibleName> & AccessibleName & BaseProps;

/** Name it with `aria-labelledby` and its heading's ID, or with `aria-label`. Without a name it isn't a landmark */
export const Section = ({ testId, trackingId, ...rest }: SectionProps) => (
  <section {...dataIds({ testId, trackingId })} {...rest} />
);
