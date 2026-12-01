import { describe, expect, it } from 'vitest';
import { isErr, isOk } from '../../../../../src/shared-kernel/domain/Result';
import { UnsupportedLanguageError } from '../../../../../src/contexts/language/domain/errors/UnsupportedLanguageError';
import {
  LanguageCode,
  SUPPORTED_LANGUAGES,
} from '../../../../../src/contexts/language/domain/model/LanguageCode';

describe('LanguageCode', () => {
  it.each(SUPPORTED_LANGUAGES)('parses %s as a valid code', (lang) => {
    const r = LanguageCode.from(lang);
    expect(isOk(r)).toBe(true);
    if (isOk(r)) expect(r.value.value).toBe(lang);
  });

  it('parses uppercase input by normalizing', () => {
    const r = LanguageCode.from('EN');
    expect(isOk(r)).toBe(true);
    if (isOk(r)) expect(r.value.value).toBe('en');
  });

  it('rejects unsupported codes', () => {
    const r = LanguageCode.from('fr');
    expect(isErr(r)).toBe(true);
    if (isErr(r)) {
      expect(r.error).toBeInstanceOf(UnsupportedLanguageError);
      expect(r.error.code).toBe('fr');
    }
  });

  it('serializes via toString()', () => {
    expect(LanguageCode.fromTrusted('es').toString()).toBe('es');
  });
});
