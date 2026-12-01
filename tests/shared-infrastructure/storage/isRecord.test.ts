import { describe, expect, it } from 'vitest';
import { isRecord } from '../../../src/shared-infrastructure/storage/isRecord';

describe('isRecord', () => {
  it('accepts objects and arrays, and nothing else', () => {
    expect(isRecord({})).toBe(true);
    expect(isRecord([])).toBe(true);
    for (const v of [null, undefined, 5, 'x', true]) {
      expect(isRecord(v)).toBe(false);
    }
  });
});
