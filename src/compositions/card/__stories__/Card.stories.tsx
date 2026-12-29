import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { Article } from '../../../base/article';
import { Button } from '../../../base/button';
import { Image } from '../../../base/image';
import { Link } from '../../../base/link';
import { Text } from '../../../base/text';
import { ButtonGroup } from '../../button-group';
import { Card, type CardPadding, type CardProps } from '../Card';

const paddings: CardPadding[] = ['none', 'sm', 'md', 'lg'];

const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><rect width="600" height="300" fill="teal"/><circle cx="300" cy="150" r="140" fill="white" fill-opacity="0.5"/></svg>',
)}`;

const meta = {
  title: 'Compositions/Card',
  component: Card,
  args: { title: 'Pro plan', description: 'Billed monthly', children: 'Ten seats and unlimited projects.' },
  argTypes: {
    title: { control: 'text' },
    titleLevel: { control: 'select', options: [1, 2, 3, 4, 5, 6] },
    meta: { control: 'text' },
    description: { control: 'text' },
    children: { control: 'text' },
    padding: { control: 'select', options: paddings },
  },
  // Typed, because Storybook infers no args from a decorator on a component whose props are a union
  decorators: [(Story: React.ComponentType) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { padding: 'md' } };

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

// meta wraps below the title when there's no room
export const WithMeta: Story = {
  name: 'With meta',
  args: { title: 'Lake map', meta: 'March 2026', description: 'A map drawn from survey data' },
};

// The title takes more than text, so part of it can look different
export const StyledTitle: Story = {
  name: 'Styled title',
  args: { title: <>Lead engineer · <em className="font-normal">Acme</em></>, meta: '2024 to 2026' },
  argTypes: { title: { control: false } },
};

// The media reaches the edges, and its top corners follow the Card's
export const WithMedia: Story = {
  name: 'With media',
  args: {
    media: <Image src={picture} alt="A pale circle on teal" ratio="16/9" />,
    title: 'Lake map',
    meta: 'March 2026',
  },
};

// The Link needs block, so its focus ring wraps the picture. The Card doesn't clip it
export const WithLinkedMedia: Story = {
  name: 'With linked media',
  args: {
    media: (
      <Link href="#lake-map" className="block">
        <Image src={picture} alt="Lake map" ratio="16/9" />
      </Link>
    ),
    title: 'Lake map',
    meta: 'March 2026',
  },
};

// Only the title is a link, and it opens in a new tab
export const Linked: Story = {
  args: { href: 'https://example.com', newTabLabel: 'Opens in a new tab', meta: 'March 2026' },
};

// An Article makes it a post or a project
export const AsAnArticle: Story = {
  name: 'As an article',
  args: { children: undefined },
  render: (args) => (
    <Article aria-label="Lake map">
      <Card
        {...args}
        media={<Image src={picture} alt="" ratio="16/9" />}
        title="Lake map"
        titleLevel={2}
        meta="March 2026"
        description="A map of the lake, drawn from survey data"
      />
    </Article>
  ),
};
