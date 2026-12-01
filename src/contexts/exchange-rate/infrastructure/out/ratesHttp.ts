import { err, ok, type Result } from '../../../../shared-kernel/domain/Result';
import { ExchangeRateFetchError } from '../../domain/errors/ExchangeRateFetchError';

export type Rates = Record<string, number>;

export const asObject = (value: unknown): object | null =>
  typeof value === 'object' ? value : null;

export const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export const parseRatesField = (raw: unknown): Rates | null => {
  const candidate = asObject(
    (asObject(raw) as { rates?: unknown } | null)?.rates,
  );
  if (candidate === null) return null;
  const result: Rates = {};
  for (const [code, value] of Object.entries(candidate)) {
    if (!isFiniteNumber(value)) return null;
    result[code] = value;
  }
  return result;
};

export const fetchRates = async (
  fetchFn: typeof fetch,
  url: string,
  parse: (json: unknown) => Rates | null,
): Promise<Result<Rates, ExchangeRateFetchError>> => {
  try {
    const response = await fetchFn(url);
    if (!response.ok) {
      return err(new ExchangeRateFetchError(`HTTP ${response.status}`));
    }
    const rates = parse(await response.json());
    if (rates === null) {
      return err(new ExchangeRateFetchError('Invalid response shape'));
    }
    return ok(rates);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown error';
    return err(new ExchangeRateFetchError(reason));
  }
};
