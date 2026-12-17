// src/compositions/gallery/Gallery.tsx: pictures in a grid, all cropped to the same shape
import { gridVariants, type GridColumns, type GridGap, type GridMinChildWidth } from '../../base/grid';
import { Image, type ImageProps, type ImageRatio } from '../../base/image';
import { List, ListItem, type ListProps } from '../../base/list';
import { childId, cn } from '../../core';

/** Image's props, except `ratio`, which the Gallery sets for all of them */
export type GalleryImage = Omit<ImageProps, 'ratio' | 'testId'>;

export type GalleryProps = Omit<ListProps, 'children' | 'variant' | 'gap'> & {
  /** Each `src` once, because it's the React key. An image's `id` names its test ID part */
  images: readonly GalleryImage[];
  /** Crops every image to this shape. Without it, each keeps its own */
  ratio?: ImageRatio;
  gap?: GridGap;
} & (
    | { columns?: GridColumns; minChildWidth?: never }
    | { columns?: never; minChildWidth?: GridMinChildWidth }
  );

/** The test ID goes on the list, and each image's is `<testId>__image-<id>`, or `__image-<index>` without one */
export const Gallery = ({
  images, ratio, columns, minChildWidth, gap, className, testId, ...rest
}: GalleryProps) => (
  <List
    variant="plain"
    // Grid's own layout, on a list, so screen readers count the pictures
    className={cn(gridVariants({ columns: columns ?? (minChildWidth ? undefined : 1), minChildWidth, gap }), className)}
    testId={testId}
    {...rest}
  >
    {images.map(({ className: imageClassName, ...image }, index) => (
      <ListItem key={image.src}>
        <Image
          ratio={ratio}
          className={cn('w-full', imageClassName)}
          testId={childId(testId, `image-${image.id ?? index}`)}
          {...image}
        />
      </ListItem>
    ))}
  </List>
);
