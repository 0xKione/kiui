// src/compositions/card/Card.tsx: a bordered surface with an optional heading, meta and media
import { Children } from 'react';
import { Box } from '../../base/box';
import { Icon } from '../../base/icon';
import { Link } from '../../base/link';
import { Stack, type StackPadding, type StackProps } from '../../base/stack';
import { Text, type TextLevel } from '../../base/text';
import { childId, cn } from '../../core';

export type CardPadding = StackPadding;

type CardTitle =
  | {
      /** A heading at `titleLevel`. With `href` it's inside a link, so it can't hold a link of its own */
      title: React.ReactNode;
      /** Makes the title a link, which opens in a new tab. The rest of the Card isn't a link */
      href: string;
      /** Names the link-out icon beside the title for screen readers, such as "Opens in a new tab" */
      newTabLabel: string;
    }
  | { title?: React.ReactNode; href?: never; newTabLabel?: never };

export type CardProps = Omit<StackProps, 'title' | 'direction' | 'gap' | 'align'> & CardTitle & {
  /** The heading's level, 3 by default. Changes the element, not its size */
  titleLevel?: TextLevel;
  /** Beside the title, such as a date. Wraps below it when there's no room */
  meta?: string;
  description?: string;
  /**
   * Above everything, edge to edge, such as an Image, or an Image in a Link. Its top corners are rounded to fit the
   * Card's: the first child, and an image or video directly in it. Something nested deeper, such as a background, isn't
   * rounded. The rounding matches Card's own corners, so a `className` that changes them won't match
   */
  media?: React.ReactNode;
};

// Unlike a truthy check, keeps 0 and skips a list of only false or null
const hasContent = (node: React.ReactNode) => Children.toArray(node).some((child) => child !== '');

/** With `href`, the title's link has the test ID `<testId>__link` */
export const Card = ({
  title, href, newTabLabel, titleLevel = 3, meta, description, media, padding = 'md', className, testId, trackingId,
  children, ...rest
}: CardProps) => {
  const hasTitle = hasContent(title);
  const hasMeta = Boolean(meta);
  const heading = hasTitle && (
    <Text level={titleLevel} size="subtitle" weight="semibold" testId={childId(testId, 'title')}>
      {href ? (
        // Keeps the title's own color and weight, and underlines on hover like any standalone link
        <Link
          variant="standalone"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-inherit font-semibold"
          testId={childId(testId, 'link')}
        >
          {/* A space, not a margin, so screen readers hear one between the title and the icon's name */}
          {title}{' '}<Icon type="external-link" title={newTabLabel} />
        </Link>
      ) : title}
    </Text>
  );
  const metaText = hasMeta && (
    <Text size="caption" color="secondary" testId={childId(testId, 'meta')}>{meta}</Text>
  );
  const content = (
    <>
      {(hasTitle || hasMeta || description) && (
        <Stack gap="xs" testId={childId(testId, 'header')}>
          {/* A row only with meta, so a Card without it renders as before */}
          {hasMeta ? (
            <Stack direction="row" wrap gap="xs" align="baseline" className="justify-between gap-x-4">
              {heading}
              {metaText}
            </Stack>
          ) : heading}
          {description && (
            <Text size="caption" color="secondary" testId={childId(testId, 'description')}>
              {description}
            </Text>
          )}
        </Stack>
      )}
      {hasContent(children) && <Box testId={childId(testId, 'body')}>{children}</Box>}
    </>
  );
  const surface = 'rounded-md border border-border bg-surface text-primary';
  if (!hasContent(media)) {
    return (
      <Stack padding={padding} className={cn(surface, className)} testId={testId} trackingId={trackingId} {...rest}>
        {content}
      </Stack>
    );
  }
  // The padding moves inside, so the media reaches the edges
  return (
    <Stack gap="none" className={cn(surface, className)} testId={testId} trackingId={trackingId} {...rest}>
      <Box className="card-media" testId={childId(testId, 'media')}>{media}</Box>
      <Stack padding={padding}>{content}</Stack>
    </Stack>
  );
};
