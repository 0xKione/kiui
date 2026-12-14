import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../base/button';
import { Text } from '../../../base/text';
import { ButtonGroup } from '../../button-group';
import { Card, type CardLevel, type CardPadding, type CardProps } from '../Card';

const paddings: CardPadding[] = ['none', 'sm', 'md', 'lg'];
const levels: CardLevel[] = [1, 2, 3, 4, 5, 6];

const meta = {
  title: 'Compositions/Card',
  component: Card,
  args: { title: 'Pro plan', description: 'Billed monthly', children: 'Ten seats and unlimited projects.' },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    children: { control: 'text' },
    level: { control: 'select', options: levels },
    padding: { control: 'select', options: paddings },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { level: 3, padding: 'md' } };

export const Paddings: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="grid gap-6">
      {paddings.map((padding) => (
        <Card key={padding} {...args} title={padding} padding={padding} />
      ))}
    </div>
  ),
};

export const WithActions: Story = {
  name: 'With actions',
  args: {
    children: (
      <ButtonGroup aria-label="Plan actions" className="justify-end">
        <Button size="sm" variant="outline" color="primary">Cancel</Button>
        <Button size="sm">Upgrade</Button>
      </ButtonGroup>
    ),
  },
  argTypes: { children: { control: false } },
};

// Reads the IDs from the rendered DOM, so the list shows what a test would find
const CardWithIds = (props: CardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const parts = ref.current?.querySelectorAll<HTMLElement>('[data-testid]') ?? [];
    setIds(Array.from(parts, (part) => part.dataset.testid ?? ''));
  }, [props.testId, props.title, props.description, props.children]);
  return (
    <div className="grid gap-4">
      <Card {...props} ref={ref} />
      <Text size="caption" color="secondary">testId=&quot;{props.testId}&quot; gives its parts:</Text>
      <ul className="text-sm">
        {ids.map((id) => (
          <li key={id}><code>{id}</code></li>
        ))}
      </ul>
    </div>
  );
};

export const ChildIds: Story = {
  name: 'Child IDs',
  args: { testId: 'plan' },
  render: (args) => <CardWithIds {...args} />,
};
