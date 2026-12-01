import { beforeEach, describe, expect, it } from 'vitest';
import { PinnedCurrency } from '../../../../../src/contexts/pinned-currencies/domain/model/PinnedCurrency';
import { LocalStoragePinnedCurrenciesRepository } from '../../../../../src/contexts/pinned-currencies/infrastructure/out/LocalStoragePinnedCurrenciesRepository';
import { buildMemoryStorage } from '../../../../helpers/memoryStorage';

const KEY = 'converthub:pinned-currencies';

const stored = { code: 'USD', pinnedAt: 1700000000000 };

describe('LocalStoragePinnedCurrenciesRepository', () => {
  let storage: Storage;
  let repo: LocalStoragePinnedCurrenciesRepository;

  beforeEach(() => {
    storage = buildMemoryStorage();
    repo = new LocalStoragePinnedCurrenciesRepository(storage);
  });

  it('loads the on-disk format with every field', () => {
    storage.setItem(KEY, JSON.stringify([stored]));
    const [p] = repo.loadAll();
    expect(p?.code).toBe('USD');
    expect(p?.pinnedAt.getTime()).toBe(1700000000000);
  });

  it('saves exactly the on-disk format under its key', () => {
    repo.saveAll([new PinnedCurrency('USD', new Date(1700000000000))]);
    expect(JSON.parse(storage.getItem(KEY) ?? 'null')).toEqual([stored]);
  });

  it('drops a stored pin with a wrongly typed field', () => {
    for (const override of [{ code: 1 }, { pinnedAt: '1700000000000' }]) {
      storage.setItem(KEY, JSON.stringify([{ ...stored, ...override }]));
      expect(repo.loadAll()).toEqual([]);
    }
  });

  it('keeps valid entries next to null and primitive ones', () => {
    storage.setItem(KEY, JSON.stringify([null, 5, 'x', stored, [], true]));
    expect(repo.loadAll()).toHaveLength(1);
  });

  it('never calls setItem while loading', () => {
    storage.setItem(KEY, JSON.stringify([{ code: 'USD', pinnedAt: 1 }]));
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
