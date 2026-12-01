import { beforeEach, describe, expect, it } from 'vitest';
import { TravelNote } from '../../../../../src/contexts/notes/domain/model/TravelNote';
import { LocalStorageNotesRepository } from '../../../../../src/contexts/notes/infrastructure/out/LocalStorageNotesRepository';
import { buildMemoryStorage } from '../../../../helpers/memoryStorage';

const KEY = 'converthub:notes';

const stored = {
  id: 'n-1',
  text: 'coffee at Café de Flore',
  location: 'Paris',
  createdAt: 1700000000000,
};

describe('LocalStorageNotesRepository', () => {
  let storage: Storage;
  let repo: LocalStorageNotesRepository;

  beforeEach(() => {
    storage = buildMemoryStorage();
    repo = new LocalStorageNotesRepository(storage);
  });

  it('loads the on-disk format with every field', () => {
    storage.setItem(KEY, JSON.stringify([stored]));
    const [n] = repo.loadAll();
    expect(n?.id).toBe('n-1');
    expect(n?.text).toBe('coffee at Café de Flore');
    expect(n?.location).toBe('Paris');
    expect(n?.createdAt.getTime()).toBe(1700000000000);
  });

  it('saves exactly the on-disk format under its key, with a null location', () => {
    repo.saveAll([
      new TravelNote('n-1', {
        text: 'coffee at Café de Flore',
        location: null,
        createdAt: new Date(1700000000000),
      }),
    ]);
    expect(JSON.parse(storage.getItem(KEY) ?? 'null')).toEqual([
      { ...stored, location: null },
    ]);
  });

  it('loads a stored null location', () => {
    storage.setItem(KEY, JSON.stringify([{ ...stored, location: null }]));
    expect(repo.loadAll()[0]?.location).toBeNull();
  });

  it('drops a stored note with a wrongly typed field', () => {
    for (const override of [
      { id: 1 },
      { text: 1 },
      { location: 1 },
      { location: undefined },
      { createdAt: '1700000000000' },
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
