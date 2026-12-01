import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RATE_PROVIDER,
  RATE_PROVIDERS,
  isRateProvider,
} from '../../../../../src/contexts/exchange-rate/domain/model/RateProvider';

describe('RateProvider', () => {
  it('defaults to exchangerate-api', () => {
    expect(DEFAULT_RATE_PROVIDER).toBe('exchangerate-api');
  });

  it('accepts every listed provider and nothing else', () => {
    expect(RATE_PROVIDERS.every(isRateProvider)).toBe(true);
    expect(isRateProvider('bogus')).toBe(false);
    expect(isRateProvider('')).toBe(false);
  });
});
