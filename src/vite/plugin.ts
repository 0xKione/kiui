// src/vite/plugin.ts: published as kiui/vite
import type { Plugin } from 'vite';

export default function kiui(): Plugin {
  return {
    name: 'kiui',
    config: () => ({ resolve: { alias: [{ find: /^@kiui\/(.*)$/, replacement: 'kiui/$1' }] } }),
  };
}
