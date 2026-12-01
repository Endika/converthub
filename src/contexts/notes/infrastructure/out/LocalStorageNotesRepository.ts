import { TravelNote } from '../../domain/model/TravelNote';
import type { NotesRepositoryPort } from '../../domain/ports/out/NotesRepositoryPort';
import { isRecord } from '../../../../shared-infrastructure/storage/isRecord';
import {
  JsonListStore,
  type JsonListCodec,
} from '../../../../shared-infrastructure/storage/JsonListStore';

const STORAGE_KEY = 'converthub:notes';

interface PersistedNote {
  id: string;
  text: string;
  location: string | null;
  createdAt: number;
}

const isPersistedNote = (data: unknown): data is PersistedNote => {
  if (!isRecord(data)) return false;
  const n = data as Partial<PersistedNote>;
  return (
    typeof n.id === 'string' &&
    typeof n.text === 'string' &&
    (n.location === null || typeof n.location === 'string') &&
    typeof n.createdAt === 'number'
  );
};

const toEntity = (p: PersistedNote): TravelNote =>
  new TravelNote(p.id, {
    text: p.text,
    location: p.location,
    createdAt: new Date(p.createdAt),
  });

const toPersisted = (n: TravelNote): PersistedNote => ({
  id: n.id,
  text: n.text,
  location: n.location,
  createdAt: n.createdAt.getTime(),
});

const codec: JsonListCodec<TravelNote, PersistedNote> = {
  isPersisted: isPersistedNote,
  toEntity,
  toPersisted,
};

export class LocalStorageNotesRepository
  extends JsonListStore<TravelNote, PersistedNote>
  implements NotesRepositoryPort
{
  constructor(storage: Storage = localStorage) {
    super(storage, STORAGE_KEY, codec);
  }
}
