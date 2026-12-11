import { describe, expect, it } from 'vitest';
import { cn } from '../cn';

describe('cn', () => {
  it('should let a later class win a tailwind conflict', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });

  it('should drop falsy values', () => {
    expect(cn('a', false, undefined, null, 'b')).toBe('a b');
  });
});
