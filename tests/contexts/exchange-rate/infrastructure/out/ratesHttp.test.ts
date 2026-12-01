import { describe, expect, it, vi } from 'vitest';
import { isErr, isOk } from '../../../../../src/shared-kernel/domain/Result';
import { ExchangeRateFetchError } from '../../../../../src/contexts/exchange-rate/domain/errors/ExchangeRateFetchError';
import {
  asObject,
  fetchRates,
  isFiniteNumber,
  parseRatesField,
} from '../../../../../src/contexts/exchange-rate/infrastructure/out/ratesHttp';
import { buildResponse } from '../../../../helpers/httpResponse';

describe('asObject', () => {
  it('returns objects and arrays as they are, and null for anything else', () => {
    const o = { a: 1 };
    expect(asObject(o)).toBe(o);
    expect(asObject([])).not.toBeNull();
    expect(asObject(null)).toBeNull();
    expect(asObject('s')).toBeNull();
    expect(asObject(undefined)).toBeNull();
  });
});

describe('isFiniteNumber', () => {
  it('accepts only finite numbers', () => {
    for (const [value, expected] of [
      [1, true],
      [0, true],
      [NaN, false],
      [Infinity, false],
      ['1', false],
      [null, false],
    ]) {
      expect(isFiniteNumber(value)).toBe(expected);
    }
  });
});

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

  it('reports the message of a thrown Error', async () => {
    const result = await fetchRates(
      vi.fn(async () => {
        throw new Error('network down');
      }),
      'u',
      parse,
    );
    expect(isErr(result) && result.error.reason).toBe('network down');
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
