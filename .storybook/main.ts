import type { StorybookConfig } from '@storybook/react-vite';
import tailwindcss from '@tailwindcss/vite';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/__stories__/*.stories.tsx'],
  // The library is TypeScript 7. Storybook's prop tables (Controls, Docs args table) need the
  // classic TS API, which TS 7.0 dropped, so docgen alone reads TypeScript 6, installed under its
  // own name. Remove this, and @typescript/typescript6, once Storybook supports TS 7.1+ directly
  typescript: { docgenSpecifier: '@typescript/typescript6' },
  viteFinal: (viteConfig) => mergeConfig(viteConfig, { plugins: [tailwindcss()] }),
};

export default config;
