import { describe, expect, it } from 'vitest';
import {
  ok,
  type Result,
} from '../../../../../src/shared-kernel/domain/Result';
import type { ExchangeRateFetchError } from '../../../../../src/contexts/exchange-rate/domain/errors/ExchangeRateFetchError';
import type { RateProvider } from '../../../../../src/contexts/exchange-rate/domain/model/RateProvider';
import type { ExchangeRateApiPort } from '../../../../../src/contexts/exchange-rate/domain/ports/out/ExchangeRateApiPort';
import { SelectorExchangeRateApi } from '../../../../../src/contexts/exchange-rate/infrastructure/out/SelectorExchangeRateApi';

const stubAdapter = (
  marker: string,
): ExchangeRateApiPort & { calls: string[] } => {
  const calls: string[] = [];
  return {
    calls,
    async fetchLatest(
      base: string,
    ): Promise<Result<Record<string, number>, ExchangeRateFetchError>> {
      calls.push(base);
      return ok({ [base]: 1, [`${marker}-rate`]: 42 });
    },
  };
};

describe('SelectorExchangeRateApi', () => {
  it('re-reads the preference on every call, so a runtime change is honored', async () => {
    const a = stubAdapter('A');
    const b = stubAdapter('B');
    const c = stubAdapter('C');
    const d = stubAdapter('D');
    let active: RateProvider = 'exchangerate-api';
    const selector = new SelectorExchangeRateApi(
      {
        'exchangerate-api': a,
        frankfurter: b,
        'open-er-api': c,
        fawazahmed: d,
      },
      { get: () => active, set: () => undefined },
    );

    await selector.fetchLatest('EUR');
    active = 'fawazahmed';
    await selector.fetchLatest('EUR');

    expect(a.calls).toEqual(['EUR']);
    expect(d.calls).toEqual(['EUR']);
  });
});
