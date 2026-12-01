import {
  isSupportedLanguage,
  type SupportedLanguage,
} from '../../domain/model/LanguageCode';
import type { LanguageRepositoryPort } from '../../domain/ports/out/LanguageRepositoryPort';

const STORAGE_KEY = 'converthub:language';

export class LocalStorageLanguageRepository implements LanguageRepositoryPort {
  constructor(private readonly storage: Storage = localStorage) {}

  load(): SupportedLanguage | null {
    const raw = this.storage.getItem(STORAGE_KEY);
    // Stryker disable next-line ConditionalExpression: isSupportedLanguage(null) is false too, so the guard only narrows the type
    if (raw === null) return null;
    return isSupportedLanguage(raw) ? raw : null;
  }

  save(code: SupportedLanguage): void {
    this.storage.setItem(STORAGE_KEY, code);
  }
}
