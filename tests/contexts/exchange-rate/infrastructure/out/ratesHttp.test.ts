import { describe, expect, it, vi } from 'vitest';
import { isErr, isOk } from '../../../../../src/shared-kernel/domain/Result';
import { ExchangeRateFetchError } from '../../../../../src/contexts/exchange-rate/domain/errors/ExchangeRateFetchError';
import {
  fetchRates,
  parseRatesField,
} from '../../../../../src/contexts/exchange-rate/infrastructure/out/ratesHttp';
import { buildResponse } from '../../../../helpers/httpResponse';

describe('parseRatesField', () => {
  it('copies the rates field', () => {
    expect(parseRatesField({ rates: { EUR: 0.9, USD: 1 } })).toEqual({
      EUR: 0.9,
      USD: 1,
    });
  });

  it('rejects anything but an object with a numeric rates map', () => {
    for (const raw of [
      null,
      'text',
      {},
      { rates: null },
      { rates: 'x' },
      { rates: { EUR: '0.9' } },
      { rates: { EUR: 1, GBP: NaN } },
      { rates: { EUR: Infinity } },
    ]) {
      expect(parseRatesField(raw)).toBeNull();
    }
  });
});

describe('fetchRates', () => {
  const parse = (json: unknown) => (json === 'good' ? { EUR: 1 } : null);

  it('fetches the url and returns what parse produced', async () => {
    const fetchFn = vi.fn(async () => buildResponse('good'));
    const result = await fetchRates(fetchFn, 'https://x/y', parse);
    expect(fetchFn).toHaveBeenCalledWith('https://x/y');
    expect(isOk(result) && result.value).toEqual({ EUR: 1 });
  });

  it('reports the HTTP status of a non-2xx response without parsing', async () => {
    const response = buildResponse('good', false, 429);
    const result = await fetchRates(
      vi.fn(async () => response),
      'u',
      parse,
    );
    expect(isErr(result) && result.error).toBeInstanceOf(
      ExchangeRateFetchError,
    );
    expect(isErr(result) && result.error.reason).toBe('HTTP 429');
    expect(response.json).not.toHaveBeenCalled();
  });

  it('reports an invalid shape when parse returns null', async () => {
    const result = await fetchRates(
      vi.fn(async () => buildResponse('bad')),
      'u',
      parse,
    );
    expect(isErr(result) && result.error.reason).toBe('Invalid response shape');
  });

  it('reports an unknown error when something that is not an Error is thrown', async () => {
    const result = await fetchRates(
      vi.fn(async () => {
        throw 'boom';
      }),
      'u',
      parse,
    );
    expect(isErr(result) && result.error.reason).toBe('Unknown error');
  });
});
