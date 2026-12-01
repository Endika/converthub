import { describe, expect, it } from 'vitest';
import type { BrowserLanguageProviderPort } from '../../../../src/contexts/language/domain/ports/out/BrowserLanguageProviderPort';
import { DetectBrowserLanguageUseCase } from '../../../../src/contexts/language/application/DetectBrowserLanguageUseCase';

const provider = (raw: string): BrowserLanguageProviderPort => ({
  getLanguage: () => raw,
});

describe('DetectBrowserLanguageUseCase', () => {
  it('falls back to en when the browser returns an empty string', () => {
    const useCase = new DetectBrowserLanguageUseCase(provider(''));
    expect(useCase.execute().value).toBe('en');
  });
});
