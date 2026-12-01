import { beforeEach, describe, expect, it } from 'vitest';
import { isErr, isOk } from '../../../src/shared-kernel/domain/Result';
import { StorageWriteError } from '../../../src/shared-kernel/domain/StorageWriteError';
import {
  JsonListStore,
  type JsonListCodec,
} from '../../../src/shared-infrastructure/storage/JsonListStore';
import { buildMemoryStorage } from '../../helpers/memoryStorage';

interface Persisted {
  n: number;
}

const codec: JsonListCodec<string, Persisted> = {
  isPersisted: (data): data is Persisted =>
    typeof data === 'object' &&
    data !== null &&
    typeof (data as Partial<Persisted>).n === 'number',
  toEntity: (p) => `#${p.n}`,
  toPersisted: (s) => ({ n: Number(s.slice(1)) }),
};

describe('JsonListStore', () => {
  let storage: Storage;
  let store: JsonListStore<string, Persisted>;

  beforeEach(() => {
    storage = buildMemoryStorage();
    store = new JsonListStore(storage, 'k', codec);
  });

  it('loads [] from an empty store', () => {
    expect(store.loadAll()).toEqual([]);
  });

  it('keeps valid items in order and drops the invalid ones', () => {
    storage.setItem(
      'k',
      JSON.stringify([{ n: 1 }, null, { n: 'x' }, { n: 2 }]),
    );
    expect(store.loadAll()).toEqual(['#1', '#2']);
  });

  it('loads [] from stored values that are not a JSON array', () => {
    for (const raw of ['not-json', '{"n":1}', 'null', '5']) {
      storage.setItem('k', raw);
      expect(store.loadAll()).toEqual([]);
    }
  });

  it('loads [] when getItem throws', () => {
    storage.getItem = () => {
      throw new Error('unavailable');
    };
    expect(store.loadAll()).toEqual([]);
  });

  it('saves the persisted shape as JSON under its own key and reports ok', () => {
    const result = store.saveAll(['#1', '#2']);
    expect(isOk(result)).toBe(true);
    expect(storage.getItem('k')).toBe('[{"n":1},{"n":2}]');
    expect(store.loadAll()).toEqual(['#1', '#2']);
  });

  it('reports a StorageWriteError and keeps the previous value when setItem fails', () => {
    store.saveAll(['#1']);
    storage.setItem = () => {
      throw new Error('quota');
    };
    const result = store.saveAll(['#2']);
    expect(isErr(result)).toBe(true);
    if (isErr(result)) expect(result.error).toBeInstanceOf(StorageWriteError);
    expect(store.loadAll()).toEqual(['#1']);
  });
});
