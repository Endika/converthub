import { describe, expect, it } from 'vitest';
import { isValidAmount } from '../../../../../src/contexts/conversion/domain/model/isValidAmount';

describe('isValidAmount', () => {
  it('accepts zero and positive finite numbers', () => {
    for (const v of [0, 1, 0.5]) {
      expect(isValidAmount(v)).toBe(true);
    }
  });

  it('rejects negatives and non-finite numbers', () => {
    for (const v of [-1, -0.001, NaN, Infinity, -Infinity]) {
      expect(isValidAmount(v)).toBe(false);
    }
  });
});
