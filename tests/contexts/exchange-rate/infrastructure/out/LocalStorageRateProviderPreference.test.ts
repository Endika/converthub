import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocalStorageRateProviderPreference } from '../../../../../src/contexts/exchange-rate/infrastructure/out/LocalStorageRateProviderPreference';

const KEY = 'converthub.rateProvider';

describe('LocalStorageRateProviderPreference', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('defaults to exchangerate-api when nothing is stored', () => {
    expect(new LocalStorageRateProviderPreference().get()).toBe(
      'exchangerate-api',
    );
  });

  it('returns the stored provider', () => {
    localStorage.setItem(KEY, 'frankfurter');
    expect(new LocalStorageRateProviderPreference().get()).toBe('frankfurter');
  });

  it('ignores a stored value that is not a provider', () => {
    localStorage.setItem(KEY, 'bogus');
    expect(new LocalStorageRateProviderPreference().get()).toBe(
      'exchangerate-api',
    );
  });

  it('stores the provider under its key', () => {
    new LocalStorageRateProviderPreference().set('fawazahmed');
    expect(localStorage.getItem(KEY)).toBe('fawazahmed');
  });

  it('falls back to the default and swallows write errors when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const pref = new LocalStorageRateProviderPreference();
    expect(pref.get()).toBe('exchangerate-api');
    expect(() => pref.set('frankfurter')).not.toThrow();
  });
});
