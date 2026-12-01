import { PinnedCurrency } from '../../domain/model/PinnedCurrency';
import type { PinnedCurrenciesRepositoryPort } from '../../domain/ports/out/PinnedCurrenciesRepositoryPort';
import { isRecord } from '../../../../shared-infrastructure/storage/isRecord';
import {
  JsonListStore,
  type JsonListCodec,
} from '../../../../shared-infrastructure/storage/JsonListStore';

const STORAGE_KEY = 'converthub:pinned-currencies';

interface PersistedItem {
  code: string;
  pinnedAt: number;
}

const codec: JsonListCodec<PinnedCurrency, PersistedItem> = {
  isPersisted: (data): data is PersistedItem => {
    if (!isRecord(data)) return false;
    const i = data as Partial<PersistedItem>;
    return typeof i.code === 'string' && typeof i.pinnedAt === 'number';
  },
  toEntity: (p) => new PinnedCurrency(p.code, new Date(p.pinnedAt)),
  toPersisted: (p) => ({ code: p.code, pinnedAt: p.pinnedAt.getTime() }),
};

export class LocalStoragePinnedCurrenciesRepository
  extends JsonListStore<PinnedCurrency, PersistedItem>
  implements PinnedCurrenciesRepositoryPort
{
  constructor(storage: Storage = localStorage) {
    super(storage, STORAGE_KEY, codec);
  }
}
