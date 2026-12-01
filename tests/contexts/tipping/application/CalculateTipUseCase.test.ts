import { describe, expect, it } from 'vitest';
import { isErr, isOk } from '../../../../src/shared-kernel/domain/Result';
import type { RateConverterPort } from '../../../../src/contexts/tipping/domain/ports/out/RateConverterPort';
import { TipCalculator } from '../../../../src/contexts/tipping/domain/services/TipCalculator';
import { CalculateTipUseCase } from '../../../../src/contexts/tipping/application/CalculateTipUseCase';

class FixedRateConverter implements RateConverterPort {
  constructor(private readonly rates: Record<string, number>) {}
  convert(amount: number, from: string, to: string): number | null {
    if (from === to) return amount;
    const factor = this.rates[`${from}>${to}`];
    return factor === undefined ? null : amount * factor;
  }
}

const makeUseCase = (converter: RateConverterPort): CalculateTipUseCase =>
  new CalculateTipUseCase(new TipCalculator(), converter);

describe('CalculateTipUseCase', () => {
  it('sets home fields to null when no rate is available', () => {
    const useCase = makeUseCase(new FixedRateConverter({}));
    const result = useCase.execute({
      bill: 5000,
      billCurrency: 'JPY',
      homeCurrency: 'EUR',
      tipPercent: 0,
      splitBetween: 1,
      roundUp: false,
    });
    expect(isOk(result)).toBe(true);
    if (!isOk(result)) return;
    expect(result.value.tipAmountHome).toBeNull();
    expect(result.value.totalHome).toBeNull();
    expect(result.value.perPersonTotalHome).toBeNull();
  });

  it('propagates domain errors from invalid input', () => {
    const useCase = makeUseCase(new FixedRateConverter({}));
    const result = useCase.execute({
      bill: -1,
      billCurrency: 'EUR',
      homeCurrency: 'USD',
      tipPercent: 10,
      splitBetween: 1,
      roundUp: false,
    });
    expect(isErr(result)).toBe(true);
  });
});
