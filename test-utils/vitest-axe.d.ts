// vitest-axe 0.1.0 augments the old global `Vi` namespace, which current Vitest no longer reads.
// Register its matcher on Vitest's own Assertion types instead
import 'vitest';
import type { AxeMatchers } from 'vitest-axe/matchers';

declare module 'vitest' {
  interface Assertion<T = any> extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
