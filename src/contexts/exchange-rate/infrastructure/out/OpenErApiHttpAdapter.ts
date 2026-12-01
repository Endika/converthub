import type { ExchangeRateApiPort } from '../../domain/ports/out/ExchangeRateApiPort';
import { fetchRates, parseRatesField } from './ratesHttp';

const DEFAULT_ENDPOINT = 'https://open.er-api.com/v6/latest';

export class OpenErApiHttpAdapter implements ExchangeRateApiPort {
  constructor(
    private readonly fetchFn: typeof fetch = fetch.bind(globalThis),
    private readonly endpoint: string = DEFAULT_ENDPOINT,
  ) {}

  fetchLatest(baseCurrency: string) {
    return fetchRates(
      this.fetchFn,
      `${this.endpoint}/${baseCurrency}`,
      parseRatesField,
    );
  }
}
