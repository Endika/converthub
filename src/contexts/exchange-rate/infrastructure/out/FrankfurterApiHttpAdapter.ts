import type { ExchangeRateApiPort } from '../../domain/ports/out/ExchangeRateApiPort';
import { fetchRates, parseRatesField } from './ratesHttp';

const DEFAULT_ENDPOINT = 'https://api.frankfurter.dev/v1/latest';

export class FrankfurterApiHttpAdapter implements ExchangeRateApiPort {
  constructor(
    private readonly fetchFn: typeof fetch = fetch.bind(globalThis),
    private readonly endpoint: string = DEFAULT_ENDPOINT,
  ) {}

  fetchLatest(baseCurrency: string) {
    return fetchRates(
      this.fetchFn,
      `${this.endpoint}?from=${encodeURIComponent(baseCurrency)}`,
      (json) => {
        const rates = parseRatesField(json);
        if (rates !== null) rates[baseCurrency] = 1;
        return rates;
      },
    );
  }
}
