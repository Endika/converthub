import { describe, expect, it } from 'vitest';
import { isErr, isOk } from '../../../../../src/shared-kernel/domain/Result';
import { InvalidAmountError } from '../../../../../src/contexts/conversion/domain/errors/InvalidAmountError';
import { CurrencyCode } from '../../../../../src/contexts/conversion/domain/model/CurrencyCode';
import { Money } from '../../../../../src/contexts/conversion/domain/model/Money';

const USD = CurrencyCode.fromTrusted('USD');
const EUR = CurrencyCode.fromTrusted('EUR');

describe('Money', () => {
  it('builds money with a non-negative amount and a currency', () => {
    const r = Money.from(100, USD);
    expect(isOk(r)).toBe(true);
    if (isOk(r)) {
      expect(r.value.amount).toBe(100);
      expect(r.value.currency.value).toBe('USD');
    }
  });

  it('rejects negative amounts', () => {
    const r = Money.from(-1, USD);
    expect(isErr(r)).toBe(true);
    if (isErr(r)) expect(r.error).toBeInstanceOf(InvalidAmountError);
  });

  it('compares by amount and currency', () => {
    const a = Money.fromTrusted(100, USD);
    const b = Money.fromTrusted(100, USD);
    const c = Money.fromTrusted(100, EUR);
    expect(a.equals(b)).toBe(true);
    expect(a.equals(c)).toBe(false);
  });
});
