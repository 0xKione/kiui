import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['test-utils/setup.ts'],
    include: [
      'src/**/__tests__/**/*.test.{ts,tsx}',
      'test-utils/**/__tests__/**/*.test.{ts,tsx}',
      'tooling/**/__tests__/**/*.test.ts',
    ],
  },
});
