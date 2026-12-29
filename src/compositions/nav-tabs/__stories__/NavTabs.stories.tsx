import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../../base/button';
import { Icon } from '../../../base/icon';
import { NavTab, NavTabs } from '../NavTabs';

const files = ['Button.tsx', 'Link.tsx', 'Menu.tsx', 'NavTabs.tsx', 'theme.css', 'README.md', 'package.json', 'tsdown.config.ts'];

const close = (file: string) => (
  <Button variant="ghost" color="secondary" size="sm" className="w-8 px-0" aria-label={`Close ${file}`}>
    <Icon type="close" size="sm" />
  </Button>
);

const meta = {
  title: 'Compositions/NavTabs',
  component: NavTabs,
  args: { 'aria-label': 'Open files' },
} satisfies Meta<typeof NavTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

// Links, so Tab moves between them. The current one has aria-current="page"
export const Playground: Story = {
  render: (args) => (
    <NavTabs {...args}>
      <NavTab href="#home" aria-current="page">Overview</NavTab>
      <NavTab href="#install">Install</NavTab>
      <NavTab href="#changelog">Changelog</NavTab>
    </NavTabs>
  ),
};

// end sits beside each link, and the row scrolls when the tabs don't fit
export const WithCloseButtons: Story = {
  name: 'With close buttons',
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
  render: (args) => (
    <NavTabs {...args}>
      {files.map((file, index) => (
        <NavTab key={file} href={`#${file}`} aria-current={index === 0 ? 'page' : undefined} end={close(file)}>
          {file}
        </NavTab>
      ))}
    </NavTabs>
  ),
};

// aria-current is "page" for a page, and "true" or "location" for a place in the page. All three look the same
export const CurrentTab: Story = {
  name: 'Current tab',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-6">
      {(['page', 'true', 'location'] as const).map((current) => (
        <NavTabs key={current} aria-label={`Marked with ${current}`}>
          <NavTab href="#current" aria-current={current}>{`aria-current="${current}"`}</NavTab>
          <NavTab href="#other">Another tab</NavTab>
        </NavTabs>
      ))}
    </div>
  ),
};
