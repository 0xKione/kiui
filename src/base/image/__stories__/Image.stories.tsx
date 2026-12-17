import type { Meta, StoryObj } from '@storybook/react-vite';
import { Image, type ImageFit, type ImageRatio } from '../Image';

const ratios: ImageRatio[] = ['1/1', '4/3', '3/2', '16/9'];
const fits: ImageFit[] = ['cover', 'contain'];

// Drawn in code, so the story needs no files
const src = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><rect width="600" height="300" fill="teal"/><circle cx="300" cy="150" r="140" fill="white" fill-opacity="0.5"/></svg>',
)}`;

const meta = {
  title: 'Base/Image',
  component: Image,
  args: { src, alt: 'A pale circle on teal' },
  argTypes: {
    ratio: { control: 'select', options: ratios },
    fit: { control: 'select', options: fits },
  },
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

// No ratio, so it keeps its own size and shape
export const Playground: Story = { args: { fit: 'cover' } };

export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="grid gap-6">
      {fits.map((fit) => (
        <div key={fit} className="grid grid-cols-4 items-start gap-4">
          {ratios.map((ratio) => (
            <div key={ratio} className="grid gap-2">
              <span className="text-sm text-secondary">{fit} {ratio}</span>
              <Image {...args} ratio={ratio} fit={fit} className="bg-muted" />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};
