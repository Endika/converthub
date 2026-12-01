import { describe, expect, it, vi } from 'vitest';
import { isErr, isOk } from '../../../../../src/shared-kernel/domain/Result';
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

  it('rejects a body without an object under the lowercase base key', async () => {
    for (const body of [
      null,
      'x',
      { eur: { usd: 1 } },
      { usd: null },
      { usd: 'x' },
    ]) {
      const fetchFn = vi.fn(async () => buildResponse(body));
      const result = await new FawazahmedApiHttpAdapter(fetchFn).fetchLatest(
        'USD',
      );
      expect(isErr(result) && result.error.reason).toBe(
        'Invalid response shape',
      );
    }
  });
});
