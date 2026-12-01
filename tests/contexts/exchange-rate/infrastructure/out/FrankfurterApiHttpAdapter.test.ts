import { describe, expect, it, vi } from 'vitest';
import { isErr, isOk } from '../../../../../src/shared-kernel/domain/Result';
import { FrankfurterApiHttpAdapter } from '../../../../../src/contexts/exchange-rate/infrastructure/out/FrankfurterApiHttpAdapter';
import { buildResponse } from '../../../../helpers/httpResponse';

describe('FrankfurterApiHttpAdapter', () => {
  it('requests its provider URL and returns the parsed rates', async () => {
    const fetchFn = vi.fn(async () =>
      buildResponse({ rates: { EUR: 0.92, GBP: 0.79 } }),
    );
    const result = await new FrankfurterApiHttpAdapter(fetchFn).fetchLatest(
      'USD',
    );

    expect(fetchFn).toHaveBeenCalledWith(
      'https://api.frankfurter.dev/v1/latest?from=USD',
    );
    expect(isOk(result) && result.value).toEqual({
      USD: 1,
      EUR: 0.92,
      GBP: 0.79,
    });
  });

  it('leaves an invalid payload as an error instead of adding the base', async () => {
    const fetchFn = vi.fn(async () => buildResponse({ nope: true }));
    const result = await new FrankfurterApiHttpAdapter(fetchFn).fetchLatest(
      'USD',
    );
    expect(isErr(result) && result.error.reason).toBe('Invalid response shape');
  });
});
