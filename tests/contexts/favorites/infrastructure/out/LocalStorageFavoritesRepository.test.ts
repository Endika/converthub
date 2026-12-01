import { beforeEach, describe, expect, it } from 'vitest';
import { Favorite } from '../../../../../src/contexts/favorites/domain/model/Favorite';
import { LocalStorageFavoritesRepository } from '../../../../../src/contexts/favorites/infrastructure/out/LocalStorageFavoritesRepository';
import { buildMemoryStorage } from '../../../../helpers/memoryStorage';

const KEY = 'converthub:favorites';

const stored = {
  id: 'f-1',
  type: 'money',
  fromUnit: 'USD',
  toUnit: 'EUR',
  label: '100 USD → EUR',
  amount: 100,
  createdAt: 1700000000000,
};

describe('LocalStorageFavoritesRepository', () => {
  let storage: Storage;
  let repo: LocalStorageFavoritesRepository;

  beforeEach(() => {
    storage = buildMemoryStorage();
    repo = new LocalStorageFavoritesRepository(storage);
  });

  it('loads the on-disk format with every field', () => {
    storage.setItem(KEY, JSON.stringify([stored]));
    const [f] = repo.loadAll();
    expect(f?.id).toBe('f-1');
    expect(f?.type).toBe('money');
    expect(f?.fromUnit).toBe('USD');
    expect(f?.toUnit).toBe('EUR');
    expect(f?.label).toBe('100 USD → EUR');
    expect(f?.amount).toBe(100);
    expect(f?.createdAt.getTime()).toBe(1700000000000);
  });

  it('saves exactly the on-disk format under its key', () => {
    repo.saveAll([
      new Favorite('f-1', {
        type: 'money',
        fromUnit: 'USD',
        toUnit: 'EUR',
        label: '100 USD → EUR',
        amount: 100,
        createdAt: new Date(1700000000000),
      }),
    ]);
    expect(JSON.parse(storage.getItem(KEY) ?? 'null')).toEqual([stored]);
  });

  it('reads a stored null or missing amount as no amount', () => {
    for (const override of [{ amount: null }, { amount: undefined }]) {
      storage.setItem(KEY, JSON.stringify([{ ...stored, ...override }]));
      expect(repo.loadAll()[0]?.amount).toBeNull();
    }
  });

  it('drops a stored favorite with any wrongly typed field', () => {
    for (const override of [
      { id: 1 },
      { type: 'bogus' },
      { type: 5 },
      { fromUnit: 1 },
      { toUnit: null },
      { label: 1 },
      { createdAt: '1700000000000' },
      { amount: '100' },
    ]) {
      storage.setItem(KEY, JSON.stringify([{ ...stored, ...override }]));
      expect(repo.loadAll()).toEqual([]);
    }
  });

  it('keeps valid entries next to null and primitive ones', () => {
    storage.setItem(KEY, JSON.stringify([null, 5, 'x', stored, [], true]));
    expect(repo.loadAll()).toHaveLength(1);
  });

  it('never calls setItem while loading', () => {
    storage.setItem(KEY, JSON.stringify([{ id: '1' }]));
    let writes = 0;
    const realSetItem = storage.setItem.bind(storage);
    storage.setItem = (k, v) => {
      writes += 1;
      realSetItem(k, v);
    };
    repo.loadAll();
    expect(writes).toBe(0);
  });
});
