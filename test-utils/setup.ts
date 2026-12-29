import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, expect } from 'vitest';
import * as axeMatchers from 'vitest-axe/matchers';
import '../src/test-utils/setup';

expect.extend(axeMatchers);

afterEach(() => {
  cleanup();
});
