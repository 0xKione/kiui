import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { Gallery, type GalleryImage } from '../Gallery';

const images: GalleryImage[] = [
  { src: '/lake.jpg', alt: 'The lake at dawn' },
  { src: '/dock.jpg', alt: 'The dock', loading: 'lazy' },
];

describe('Gallery', () => {
  it('should list one picture per image, in order', async () => {
    render(<Gallery images={images} />);
    const items = within(await screen.findByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(await within(items[0]!).findByRole('img', { name: 'The lake at dawn' })).toBeInTheDocument();
    expect(await within(items[1]!).findByRole('img', { name: 'The dock' })).toHaveAttribute('loading', 'lazy');
  });

  it('should put its testId on the list, and derive one for each image from its position', async () => {
    render(<Gallery images={images} testId="x" trackingId="photos" />);
    const list = await screen.findByRole('list');
    expect(list).toBe(await screen.findByTestId('x'));
    expect(list).toHaveAttribute('data-track-id', 'photos');
    expect(await screen.findByTestId('x__image-1')).toHaveAccessibleName('The dock');
  });

  it("should derive an image's test ID from its id when it has one", async () => {
    render(<Gallery images={[{ src: '/lake.jpg', alt: 'The lake at dawn', id: 'lake' }, images[1]!]} testId="x" />);
    expect(await screen.findByTestId('x__image-lake')).toHaveAccessibleName('The lake at dawn');
    expect(await screen.findByTestId('x__image-1')).toHaveAccessibleName('The dock');
  });

  it('should render no data-testid without a testId', async () => {
    const { container } = render(<Gallery images={images} />);
    await screen.findByRole('list');
    expect(container.querySelector('[data-testid]')).toBeNull();
  });

  it('should crop every image to its ratio', async () => {
    render(<Gallery images={images} ratio="4/3" minChildWidth="2xs" gap="sm" testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should lay out a set number of columns', async () => {
    render(<Gallery images={images} columns={3} testId="x" />);
    expect(await screen.findByTestId('x')).toMatchSnapshot();
  });

  it('should reject a ratio on one image', async () => {
    // @ts-expect-error: the Gallery's ratio applies to every image
    render(<Gallery images={[{ src: '/lake.jpg', alt: 'Lake', ratio: '1/1' }]} />);
    expect(await screen.findByRole('img', { name: 'Lake' })).toBeInTheDocument();
  });

  it('should reject columns with minChildWidth', async () => {
    // @ts-expect-error: one or the other
    render(<Gallery images={images} columns={2} minChildWidth="xs" />);
    expect(await screen.findByRole('list')).toBeInTheDocument();
  });

  it('should have no axe violations', async () => {
    const { container } = render(<Gallery images={images} ratio="1/1" />);
    await screen.findByRole('list');
    expect(await axe(container)).toHaveNoViolations();
  });
});
