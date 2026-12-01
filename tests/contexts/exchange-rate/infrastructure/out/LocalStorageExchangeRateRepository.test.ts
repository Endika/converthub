import { beforeEach, describe, expect, it } from 'vitest';
import { ExchangeRateSnapshot } from '../../../../../src/contexts/exchange-rate/domain/model/ExchangeRateSnapshot';
import { LocalStorageExchangeRateRepository } from '../../../../../src/contexts/exchange-rate/infrastructure/out/LocalStorageExchangeRateRepository';
import { buildMemoryStorage } from '../../../../helpers/memoryStorage';

const KEY = 'converthub:rates';

const stored = {
  base: 'USD',
  rates: { EUR: 0.92, GBP: 0.79 },
  fetchedAt: 1700000000000,
};

describe('LocalStorageExchangeRateRepository', () => {
  let storage: Storage;
  let repo: LocalStorageExchangeRateRepository;

  beforeEach(() => {
    storage = buildMemoryStorage();
    repo = new LocalStorageExchangeRateRepository(storage);
  });

  it('returns null when storage is empty', () => {
    expect(repo.load()).toBeNull();
  });

  it('loads the on-disk format with every field', () => {
    storage.setItem(KEY, JSON.stringify(stored));
    const loaded = repo.load();
    expect(loaded?.baseCurrency).toBe('USD');
    expect(loaded?.rates).toEqual({ EUR: 0.92, GBP: 0.79 });
    expect(loaded?.fetchedAt.getTime()).toBe(1700000000000);
  });

  it('saves exactly the on-disk format under its key', () => {
    repo.save(
      new ExchangeRateSnapshot(
        'USD',
        { EUR: 0.92, GBP: 0.79 },
        new Date(1700000000000),
      ),
    );
    expect(JSON.parse(storage.getItem(KEY) ?? 'null')).toEqual(stored);
  });

  it('returns null for stored values that are not a valid snapshot', () => {
    for (const raw of [
      'not-json',
      'null',
      '5',
      '{}',
      JSON.stringify({ ...stored, base: 1 }),
      JSON.stringify({ ...stored, fetchedAt: '1700000000000' }),
      JSON.stringify({ ...stored, rates: 'x' }),
      JSON.stringify({ ...stored, rates: null }),
      JSON.stringify({ base: 'USD', rates: {} }),
      JSON.stringify({ rates: {}, fetchedAt: 1 }),
    ]) {
      storage.setItem(KEY, raw);
      expect(repo.load()).toBeNull();
    }
  });
});
