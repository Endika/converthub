import { describe, expect, it } from 'vitest';
import { isErr, isOk } from '../../../../../src/shared-kernel/domain/Result';
import { InvalidCurrencyError } from '../../../../../src/contexts/conversion/domain/errors/InvalidCurrencyError';
import { CurrencyCode } from '../../../../../src/contexts/conversion/domain/model/CurrencyCode';

describe('CurrencyCode', () => {
  it('accepts a supported uppercase code', () => {
    const r = CurrencyCode.from('USD');
    expect(isOk(r)).toBe(true);
    if (isOk(r)) expect(r.value.value).toBe('USD');
  });

  it('rejects unsupported codes', () => {
    const r = CurrencyCode.from('XYZ');
    expect(isErr(r)).toBe(true);
    if (isErr(r)) {
      expect(r.error).toBeInstanceOf(InvalidCurrencyError);
      expect(r.error.code).toBe('XYZ');
    }
  });

  it('serializes via toString()', () => {
    expect(CurrencyCode.fromTrusted('GBP').toString()).toBe('GBP');
  });
});
