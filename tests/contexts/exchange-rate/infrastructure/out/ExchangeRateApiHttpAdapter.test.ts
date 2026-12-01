import { describe, expect, it, vi } from 'vitest';
import { isOk } from '../../../../../src/shared-kernel/domain/Result';
import { ExchangeRateApiHttpAdapter } from '../../../../../src/contexts/exchange-rate/infrastructure/out/ExchangeRateApiHttpAdapter';
import { buildResponse } from '../../../../helpers/httpResponse';

describe('ExchangeRateApiHttpAdapter', () => {
  it('requests its provider URL and returns the parsed rates', async () => {
    const fetchFn = vi.fn(async () =>
      buildResponse({ base: 'USD', rates: { EUR: 0.92, GBP: 0.79 } }),
    );
    const result = await new ExchangeRateApiHttpAdapter(fetchFn).fetchLatest(
      'USD',
    );

    expect(fetchFn).toHaveBeenCalledWith(
      'https://api.exchangerate-api.com/v4/latest/USD',
    );
    expect(isOk(result) && result.value).toEqual({ EUR: 0.92, GBP: 0.79 });
  });
});
