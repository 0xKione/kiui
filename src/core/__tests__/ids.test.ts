import { describe, expect, it } from 'vitest';
import { childId, dataIds } from '../ids';

describe('dataIds', () => {
  it('should write both data attributes', () => {
    expect(dataIds({ testId: 'save', trackingId: 'form.save' })).toEqual({
      'data-testid': 'save',
      'data-track-id': 'form.save',
    });
  });

  it('should leave undefined ids undefined so React drops them', () => {
    expect(dataIds({})).toEqual({ 'data-testid': undefined, 'data-track-id': undefined });
  });
});

describe('childId', () => {
  it('should build parent__part', () => {
    expect(childId('signup-email', 'input')).toBe('signup-email__input');
  });

  it('should return undefined when there is no parent', () => {
    expect(childId(undefined, 'input')).toBeUndefined();
  });
});
