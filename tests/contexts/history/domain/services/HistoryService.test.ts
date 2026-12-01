import { describe, expect, it } from 'vitest';
import { ok } from '../../../../../src/shared-kernel/domain/Result';
import { ConversionEntry } from '../../../../../src/contexts/history/domain/model/ConversionEntry';
import type { HistoryRepositoryPort } from '../../../../../src/contexts/history/domain/ports/out/HistoryRepositoryPort';
import { HistoryService } from '../../../../../src/contexts/history/domain/services/HistoryService';

const buildRepo = (initial: ConversionEntry[] = []): HistoryRepositoryPort => {
  let state = initial;
  return {
    loadAll: () => [...state],
    saveAll: (entries) => {
      state = [...entries];
      return ok(undefined);
    },
  };
};

const sampleEntry = (id?: string): ConversionEntry =>
  new ConversionEntry(id ?? crypto.randomUUID(), {
    type: 'money',
    fromValue: '1',
    fromUnit: 'USD',
    toValue: '1',
    toUnit: 'EUR',
    timestamp: new Date(),
  });

describe('HistoryService', () => {
  it('evicts oldest entry once the max is exceeded (FIFO)', () => {
    const repo = buildRepo();
    const service = new HistoryService(repo, 3);
    service.add(sampleEntry('1'));
    service.add(sampleEntry('2'));
    service.add(sampleEntry('3'));
    service.add(sampleEntry('4'));
    const list = service.list();
    expect(list).toHaveLength(3);
    expect(list.map((e) => e.id)).toEqual(['4', '3', '2']);
  });

  it('clears all entries', () => {
    const repo = buildRepo([sampleEntry('a')]);
    const service = new HistoryService(repo);
    service.clear();
    expect(service.list()).toEqual([]);
  });
});
