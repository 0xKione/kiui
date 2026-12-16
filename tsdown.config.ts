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
    'input/index': 'src/base/input/index.ts',
    'text-area/index': 'src/base/text-area/index.ts',
    'select/index': 'src/base/select/index.ts',
    'checkbox/index': 'src/base/checkbox/index.ts',
    'form/index': 'src/base/form/index.ts',
    'clickable-text/index': 'src/compositions/clickable-text/index.ts',
    'button-group/index': 'src/compositions/button-group/index.ts',
    'card/index': 'src/compositions/card/index.ts',
    'form-field/index': 'src/compositions/form-field/index.ts',
    'form-input/index': 'src/compositions/form-input/index.ts',
    'form-text-area/index': 'src/compositions/form-text-area/index.ts',
    'form-select/index': 'src/compositions/form-select/index.ts',
    'form-checkbox/index': 'src/compositions/form-checkbox/index.ts',
    'base/index': 'src/base/index.ts',
    'compositions/index': 'src/compositions/index.ts',
    'forms/index': 'src/forms/index.ts',
    'tracking/index': 'src/tracking/observe-tracking.ts',
  },
  format: ['esm'],
  platform: 'neutral',
  dts: true,
  fixedExtension: false, // .js / .d.ts, matching the exports map
  tsconfig: 'tsconfig.build.json',
  clean: true,
  // One file per source file: merging them would drop 'use client'
  unbundle: true,
  // It warns that the line may be lost. check:client makes sure it isn't
  suppressWarnings: /MODULE_LEVEL_DIRECTIVE/,
  deps: { neverBundle: [/^react(-dom)?(\/|$)/] },
  onSuccess: 'cp src/theme/theme.css dist/theme.css',
});
