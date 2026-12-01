import { describe, expect, it } from 'vitest';
import { ConversionEntry } from '../../../../../src/contexts/history/domain/model/ConversionEntry';

describe('ConversionEntry', () => {
  it('creates an entry with a generated id and timestamp', () => {
    const e = ConversionEntry.create({
      type: 'money',
      fromValue: '100',
      fromUnit: 'USD',
      toValue: '92',
      toUnit: 'EUR',
    });
    expect(e.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(e.type).toBe('money');
    expect(e.timestamp).toBeInstanceOf(Date);
  });
});
