import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ok } from '../../../../../src/shared-kernel/domain/Result';
import { ClearHistoryUseCase } from '../../../../../src/contexts/history/application/ClearHistoryUseCase';
import { GetHistoryUseCase } from '../../../../../src/contexts/history/application/GetHistoryUseCase';
import { ConversionEntry } from '../../../../../src/contexts/history/domain/model/ConversionEntry';
import type { HistoryRepositoryPort } from '../../../../../src/contexts/history/domain/ports/out/HistoryRepositoryPort';
import { HistoryService } from '../../../../../src/contexts/history/domain/services/HistoryService';
import { LanguageCode } from '../../../../../src/contexts/language/domain/model/LanguageCode';
import { LanguageService } from '../../../../../src/contexts/language/domain/services/LanguageService';
import { HistoryList } from '../../../../../src/apps/web/ui/components/HistoryList';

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

const entry = (from: string, to: string): ConversionEntry =>
  ConversionEntry.create({
    type: 'money',
    fromValue: '1',
    fromUnit: from,
    toValue: '0.92',
    toUnit: to,
  });

describe('HistoryList', () => {
  let root: HTMLElement;
  let language: LanguageService;

  beforeEach(() => {
    root = document.createElement('div');
    language = new LanguageService(LanguageCode.fromTrusted('en'));
  });

  it('renders one item per history entry', () => {
    const service = new HistoryService(
      buildRepo([entry('USD', 'EUR'), entry('EUR', 'GBP')]),
    );
    new HistoryList(
      root,
      language,
      new GetHistoryUseCase(service),
      new ClearHistoryUseCase(service),
    );
    expect(root.querySelectorAll('.entry-list__item')).toHaveLength(2);
  });

  it('clears the list when the clear button is clicked', () => {
    const service = new HistoryService(buildRepo([entry('USD', 'EUR')]));
    new HistoryList(
      root,
      language,
      new GetHistoryUseCase(service),
      new ClearHistoryUseCase(service),
    );
    const btn = root.querySelector<HTMLButtonElement>('[data-action="clear"]');
    btn?.click();
    expect(root.querySelectorAll('.entry-list__item')).toHaveLength(0);
  });

  it('refresh() re-renders from the repository', () => {
    const repo = buildRepo([entry('USD', 'EUR')]);
    const service = new HistoryService(repo);
    const list = new HistoryList(
      root,
      language,
      new GetHistoryUseCase(service),
      new ClearHistoryUseCase(service),
    );
    repo.saveAll([entry('USD', 'EUR'), entry('GBP', 'JPY')]);
    list.refresh();
    expect(root.querySelectorAll('.entry-list__item')).toHaveLength(2);
  });

  it('emits onApply with the clicked entry', () => {
    const onApply = vi.fn();
    const service = new HistoryService(buildRepo([entry('USD', 'JPY')]));
    new HistoryList(
      root,
      language,
      new GetHistoryUseCase(service),
      new ClearHistoryUseCase(service),
      { onApply },
    );
    root.querySelector<HTMLButtonElement>('[data-action="apply"]')?.click();
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply.mock.calls[0]?.[0]?.fromUnit).toBe('USD');
    expect(onApply.mock.calls[0]?.[0]?.toUnit).toBe('JPY');
  });
});
