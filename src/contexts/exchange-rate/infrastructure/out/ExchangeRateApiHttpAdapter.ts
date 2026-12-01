import type { ExchangeRateApiPort } from '../../domain/ports/out/ExchangeRateApiPort';
import { fetchRates, parseRatesField } from './ratesHttp';

const DEFAULT_ENDPOINT = 'https://api.exchangerate-api.com/v4/latest';

export class ExchangeRateApiHttpAdapter implements ExchangeRateApiPort {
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
