import { describe, expect, it, vi } from 'vitest';
import { isOk } from '../../../../../src/shared-kernel/domain/Result';
import { FawazahmedApiHttpAdapter } from '../../../../../src/contexts/exchange-rate/infrastructure/out/FawazahmedApiHttpAdapter';
import { buildResponse } from '../../../../helpers/httpResponse';

describe('FawazahmedApiHttpAdapter', () => {
  it('requests its provider URL and returns the parsed rates', async () => {
    const fetchFn = vi.fn(async () =>
      buildResponse({
        date: '2026-05-22',
        usd: { eur: 0.92, all: 82.09, weird: 'x', nul: null },
      }),
    );
    const result = await new FawazahmedApiHttpAdapter(fetchFn).fetchLatest(
      'USD',
    );

    expect(fetchFn).toHaveBeenCalledWith(
      'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
    );
    expect(isOk(result) && result.value).toEqual({ EUR: 0.92, ALL: 82.09 });
  });

  it('rejects a payload without the lowercase base key', async () => {
    const fetchFn = vi.fn(async () => buildResponse({ eur: { usd: 1 } }));
    const result = await new FawazahmedApiHttpAdapter(fetchFn).fetchLatest(
      'USD',
    );
    expect(isOk(result)).toBe(false);
  });
});
