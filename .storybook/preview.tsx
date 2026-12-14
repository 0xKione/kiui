import type { Preview } from '@storybook/react-vite';
import { useLayoutEffect } from 'react';
import './preview.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Theme, from .storybook/themes.css',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'default', title: 'Default' },
          { value: 'dark', title: 'Dark' },
          { value: 'acme', title: 'Acme (sample brand)' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'default' },
  decorators: [
    (Story, { globals }) => {
      const theme = String(globals.theme);
      // On <html>, so the page behind the story changes too
      useLayoutEffect(() => {
        document.documentElement.dataset.theme = theme;
      }, [theme]);
      return <Story />;
    },
  ],
};

export default preview;
