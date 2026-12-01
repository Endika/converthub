import {
  FAVORITE_TYPES,
  Favorite,
  type FavoriteType,
} from '../../domain/model/Favorite';
import type { FavoritesRepositoryPort } from '../../domain/ports/out/FavoritesRepositoryPort';
import { isRecord } from '../../../../shared-infrastructure/storage/isRecord';
import {
  JsonListStore,
  type JsonListCodec,
} from '../../../../shared-infrastructure/storage/JsonListStore';

const STORAGE_KEY = 'converthub:favorites';

interface PersistedFavorite {
  id: string;
  type: string;
  fromUnit: string;
  toUnit: string;
  label: string;
  amount?: number | null;
  createdAt: number;
}

const isFavoriteType = (raw: string): raw is FavoriteType =>
  (FAVORITE_TYPES as readonly string[]).includes(raw);

const isPersistedFavorite = (data: unknown): data is PersistedFavorite => {
  if (!isRecord(data)) return false;
  const f = data as Partial<PersistedFavorite>;
  return (
    typeof f.id === 'string' &&
    // Stryker disable next-line ConditionalExpression: the includes() below rejects non-strings too
    typeof f.type === 'string' &&
    isFavoriteType(f.type) &&
    typeof f.fromUnit === 'string' &&
    typeof f.toUnit === 'string' &&
    typeof f.label === 'string' &&
    typeof f.createdAt === 'number' &&
    (f.amount === undefined ||
      f.amount === null ||
      typeof f.amount === 'number')
  );
};

const toEntity = (p: PersistedFavorite): Favorite =>
  new Favorite(p.id, {
    type: p.type as FavoriteType,
    fromUnit: p.fromUnit,
    toUnit: p.toUnit,
    label: p.label,
    amount: p.amount ?? null,
    createdAt: new Date(p.createdAt),
  });

const toPersisted = (f: Favorite): PersistedFavorite => ({
  id: f.id,
  type: f.type,
  fromUnit: f.fromUnit,
  toUnit: f.toUnit,
  label: f.label,
  amount: f.amount,
  createdAt: f.createdAt.getTime(),
});

const codec: JsonListCodec<Favorite, PersistedFavorite> = {
  isPersisted: isPersistedFavorite,
  toEntity,
  toPersisted,
};

export class LocalStorageFavoritesRepository
  extends JsonListStore<Favorite, PersistedFavorite>
  implements FavoritesRepositoryPort
{
  constructor(storage: Storage = localStorage) {
    super(storage, STORAGE_KEY, codec);
  }
}
