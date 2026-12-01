import type { ExchangeRateApiPort } from '../../domain/ports/out/ExchangeRateApiPort';
import { asObject, fetchRates, isFiniteNumber, type Rates } from './ratesHttp';

const DEFAULT_ENDPOINT =
  'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies';

const parseRates = (raw: unknown, baseCurrency: string): Rates | null => {
  const candidate = asObject(
    (asObject(raw) as Record<string, unknown> | null)?.[
      baseCurrency.toLowerCase()
    ],
  );
  if (candidate === null) return null;
  const result: Rates = {};
  for (const [code, value] of Object.entries(candidate)) {
    if (isFiniteNumber(value)) result[code.toUpperCase()] = value;
  }
  return result;
};

export class FawazahmedApiHttpAdapter implements ExchangeRateApiPort {
  constructor(
    private readonly fetchFn: typeof fetch = fetch.bind(globalThis),
    private readonly endpoint: string = DEFAULT_ENDPOINT,
  ) {}

  fetchLatest(baseCurrency: string) {
    return fetchRates(
      this.fetchFn,
      `${this.endpoint}/${baseCurrency.toLowerCase()}.json`,
      (json) => parseRates(json, baseCurrency),
    );
  }
}
