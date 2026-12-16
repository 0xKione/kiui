import { describe, expect, it } from 'vitest';
import { sizeReport } from '../size-report';

const button = { name: '@kiui/react/button', passed: true, size: 636, sizeLimit: 1000 };

describe('sizeReport', () => {
  it('should list only the entries over budget', () => {
    const report = sizeReport([button, { name: '@kiui/react/card', passed: false, size: 1500, sizeLimit: 1250 }]);
    expect(report).toContain('| @kiui/react/card | 1.50 kB | 1.25 kB | +0.25 kB |');
    expect(report).not.toContain('@kiui/react/button');
  });

  it('should be empty when every entry fits', () => {
    expect(sizeReport([button])).toBe('');
  });

  it('should name an entry that has no budget', () => {
    expect(sizeReport({ error: 'Error: No size budget for toast: add one\n    at file.js:1:1' })).toBe(
      'No size budget for toast: add one',
    );
  });

  it('should be empty when size-limit failed for another reason', () => {
    expect(sizeReport({ error: "Error: ENOENT: no such file or directory, scandir 'dist'" })).toBe('');
  });
});
