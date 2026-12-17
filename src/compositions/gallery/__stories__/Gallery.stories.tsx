import type { Meta, StoryObj } from '@storybook/react-vite';
import { Gallery, type GalleryImage } from '../Gallery';

const picture = (fill: string, width = 600, height = 400) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${fill}"/><circle cx="50%" cy="50%" r="30%" fill="white" fill-opacity="0.5"/></svg>`,
  )}`;

const images: GalleryImage[] = [
  { src: picture('teal'), alt: 'A pale circle on teal' },
  { src: picture('navy', 400, 600), alt: 'A pale circle on navy, taller than wide' },
  { src: picture('olive'), alt: 'A pale circle on olive' },
  { src: picture('maroon', 800, 300), alt: 'A pale circle on maroon, very wide' },
  { src: picture('purple'), alt: 'A pale circle on purple' },
  { src: picture('slategray'), alt: 'A pale circle on gray' },
];

const meta = {
  title: 'Compositions/Gallery',
  component: Gallery,
  args: { images, ratio: '4/3', minChildWidth: '3xs', gap: 'md' },
  argTypes: {
    ratio: { control: 'select', options: [undefined, '1/1', '4/3', '3/2', '16/9'] },
    minChildWidth: { control: 'select', options: ['3xs', '2xs', 'xs', 'sm', 'md', 'lg'] },
    gap: { control: 'select', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] },
  },
} satisfies Meta<typeof Gallery>;

export default meta;
type Story = StoryObj<typeof meta>;

// As many columns as fit, and every picture cropped to the same shape
export const Playground: Story = {};

// Without a ratio, each picture keeps its own shape
export const OwnShapes: Story = { name: 'Own shapes', args: { ratio: undefined } };

export const Columns: Story = { args: { minChildWidth: undefined, columns: 3, ratio: '1/1', gap: 'sm' } };
