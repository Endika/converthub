import {
  CONVERSION_TYPES,
  ConversionEntry,
  type ConversionType,
} from '../../domain/model/ConversionEntry';
import type { HistoryRepositoryPort } from '../../domain/ports/out/HistoryRepositoryPort';
import { isRecord } from '../../../../shared-infrastructure/storage/isRecord';
import {
  JsonListStore,
  type JsonListCodec,
} from '../../../../shared-infrastructure/storage/JsonListStore';

const STORAGE_KEY = 'converthub:history';

interface PersistedEntry {
  id: string;
  type: string;
  fromValue: string;
  fromUnit: string;
  toValue: string;
  toUnit: string;
  timestamp: number;
}

const isConversionType = (raw: string): raw is ConversionType =>
  (CONVERSION_TYPES as readonly string[]).includes(raw);

const isPersistedEntry = (data: unknown): data is PersistedEntry => {
  if (!isRecord(data)) return false;
  const e = data as Partial<PersistedEntry>;
  return (
    typeof e.id === 'string' &&
    // Stryker disable next-line ConditionalExpression: the includes() below rejects non-strings too
    typeof e.type === 'string' &&
    isConversionType(e.type) &&
    typeof e.fromValue === 'string' &&
    typeof e.fromUnit === 'string' &&
    typeof e.toValue === 'string' &&
    typeof e.toUnit === 'string' &&
    typeof e.timestamp === 'number'
  );
};

const toEntity = (p: PersistedEntry): ConversionEntry =>
  new ConversionEntry(p.id, {
    type: p.type as ConversionType,
    fromValue: p.fromValue,
    fromUnit: p.fromUnit,
    toValue: p.toValue,
    toUnit: p.toUnit,
    timestamp: new Date(p.timestamp),
  });

const toPersisted = (e: ConversionEntry): PersistedEntry => ({
  id: e.id,
  type: e.type,
  fromValue: e.fromValue,
  fromUnit: e.fromUnit,
  toValue: e.toValue,
  toUnit: e.toUnit,
  timestamp: e.timestamp.getTime(),
});

const codec: JsonListCodec<ConversionEntry, PersistedEntry> = {
  isPersisted: isPersistedEntry,
  toEntity,
  toPersisted,
};

export class LocalStorageHistoryRepository
  extends JsonListStore<ConversionEntry, PersistedEntry>
  implements HistoryRepositoryPort
{
  constructor(storage: Storage = localStorage) {
    super(storage, STORAGE_KEY, codec);
  }
}
