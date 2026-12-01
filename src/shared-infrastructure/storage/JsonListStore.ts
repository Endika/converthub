import { err, ok, type Result } from '../../shared-kernel/domain/Result';
import { StorageWriteError } from '../../shared-kernel/domain/StorageWriteError';

export interface JsonListCodec<Entity, Persisted> {
  isPersisted(data: unknown): data is Persisted;
  toEntity(persisted: Persisted): Entity;
  toPersisted(entity: Entity): Persisted;
}

export class JsonListStore<Entity, Persisted> {
  constructor(
    private readonly storage: Storage,
    private readonly key: string,
    private readonly codec: JsonListCodec<Entity, Persisted>,
  ) {}

  loadAll(): Entity[] {
    try {
      const raw = this.storage.getItem(this.key);
      // Stryker disable next-line ConditionalExpression: JSON.parse(null) yields null, which is not an array
      if (raw === null) return [];
      const parsed: unknown = JSON.parse(raw);
      // Stryker disable next-line ConditionalExpression: a non-array has no filter(), so the catch below returns [] as well
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(this.codec.isPersisted).map(this.codec.toEntity);
    } catch {
      return [];
    }
  }

  saveAll(items: readonly Entity[]): Result<void, StorageWriteError> {
    try {
      this.storage.setItem(
        this.key,
        JSON.stringify(items.map(this.codec.toPersisted)),
      );
      return ok(undefined);
    } catch {
      return err(new StorageWriteError());
    }
  }
}
