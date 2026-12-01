import { describe, expect, it } from 'vitest';
import { PinnedCurrency } from '../../../../../src/contexts/pinned-currencies/domain/model/PinnedCurrency';

describe('PinnedCurrency', () => {
  it('defaults pinnedAt to now', () => {
    const before = Date.now();
    const p = new PinnedCurrency('USD');
    const after = Date.now();
    expect(p.pinnedAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(p.pinnedAt.getTime()).toBeLessThanOrEqual(after);
  });
});
