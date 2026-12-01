import { beforeEach, describe, expect, it } from 'vitest';
import { ConversionEntry } from '../../../../../src/contexts/history/domain/model/ConversionEntry';
import { LocalStorageHistoryRepository } from '../../../../../src/contexts/history/infrastructure/out/LocalStorageHistoryRepository';
import { buildMemoryStorage } from '../../../../helpers/memoryStorage';

const KEY = 'converthub:history';

const stored = {
  id: 'h-1',
  type: 'distance',
  fromValue: '10',
  fromUnit: 'km',
  toValue: '6.21',
  toUnit: 'mi',
  timestamp: 1700000000000,
};

describe('LocalStorageHistoryRepository', () => {
  let storage: Storage;
  let repo: LocalStorageHistoryRepository;

  beforeEach(() => {
    storage = buildMemoryStorage();
    repo = new LocalStorageHistoryRepository(storage);
  });

  it('loads the on-disk format with every field', () => {
    storage.setItem(KEY, JSON.stringify([stored]));
    const [e] = repo.loadAll();
    expect(e?.id).toBe('h-1');
    expect(e?.type).toBe('distance');
    expect(e?.fromValue).toBe('10');
    expect(e?.fromUnit).toBe('km');
    expect(e?.toValue).toBe('6.21');
    expect(e?.toUnit).toBe('mi');
    expect(e?.timestamp.getTime()).toBe(1700000000000);
  });

  it('saves exactly the on-disk format under its key', () => {
    repo.saveAll([
      new ConversionEntry('h-1', {
        type: 'distance',
        fromValue: '10',
        fromUnit: 'km',
        toValue: '6.21',
        toUnit: 'mi',
        timestamp: new Date(1700000000000),
      }),
    ]);
    expect(JSON.parse(storage.getItem(KEY) ?? 'null')).toEqual([stored]);
  });

  it('drops a stored entry with a wrongly typed field', () => {
    for (const override of [
      { id: 1 },
      { type: 'bogus' },
      { type: 5 },
      { fromValue: 10 },
      { fromUnit: 1 },
      { toValue: 6.21 },
      { toUnit: null },
      { timestamp: '1700000000000' },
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
