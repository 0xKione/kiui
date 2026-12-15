import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextArea, type TextAreaResize, type TextAreaSize, type TextAreaState } from '../TextArea';

const sizes: TextAreaSize[] = ['sm', 'md', 'lg'];
const states: TextAreaState[] = ['default', 'invalid'];
const resizes: TextAreaResize[] = ['none', 'vertical', 'both'];

const meta = {
  title: 'Base/TextArea',
  component: TextArea,
  args: { 'aria-label': 'Bio', placeholder: 'A few words about you', rows: 3 },
  argTypes: {
    size: { control: 'select', options: sizes },
    state: { control: 'select', options: states },
    resize: { control: 'select', options: resizes },
    rows: { control: 'number' },
    disabled: { control: 'boolean' },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { size: 'md', state: 'default', resize: 'vertical', disabled: false } };

// Every size in each state, then each way to resize it
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4">
      {sizes.flatMap((size) =>
        states.map((state) => (
          <TextArea key={`${size}-${state}`} size={size} state={state} rows={2} aria-label={`${size} ${state}`} defaultValue={`${size}, ${state}`} />
        )),
      )}
      {resizes.map((resize) => (
        <TextArea key={resize} resize={resize} rows={2} aria-label={`Resize ${resize}`} defaultValue={`resize: ${resize}`} />
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
