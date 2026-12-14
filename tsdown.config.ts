import { defineConfig } from 'tsdown';

// Entry names are the dist paths, so dist/ matches exports exactly
export default defineConfig({
  entry: {
    // One line per component, added as components land
    'button/index': 'src/base/button/index.ts',
    'link/index': 'src/base/link/index.ts',
    'text/index': 'src/base/text/index.ts',
    'label/index': 'src/base/label/index.ts',
    'box/index': 'src/base/box/index.ts',
    'stack/index': 'src/base/stack/index.ts',
    'icon/index': 'src/base/icon/index.ts',
    'tag/index': 'src/base/tag/index.ts',
    'clickable-text/index': 'src/compositions/clickable-text/index.ts',
    'button-group/index': 'src/compositions/button-group/index.ts',
    'card/index': 'src/compositions/card/index.ts',
    'base/index': 'src/base/index.ts',
    'compositions/index': 'src/compositions/index.ts',
    'forms/index': 'src/forms/index.ts',
    // 'tracking/index': 'src/tracking/observe-tracking.ts', // Phase 4
    'vite/index': 'src/vite/plugin.ts',
  },
  format: ['esm'],
  platform: 'neutral',
  dts: true,
  fixedExtension: false, // .js / .d.ts, matching the exports map
  tsconfig: 'tsconfig.build.json',
  clean: true,
  deps: { neverBundle: [/^react(-dom)?(\/|$)/, /^vite(\/|$)/] },
  onSuccess: 'cp src/theme/theme.css dist/theme.css',
});
