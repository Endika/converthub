import { describe, expect, it } from 'vitest';
import { isErr, isOk } from '../../../../src/shared-kernel/domain/Result';
import { InvalidAmountError } from '../../../../src/contexts/conversion/domain/errors/InvalidAmountError';
import { InvalidUnitError } from '../../../../src/contexts/conversion/domain/errors/InvalidUnitError';
import { SpeedConversionService } from '../../../../src/contexts/conversion/domain/services/SpeedConversionService';
import { ConvertSpeedUseCase } from '../../../../src/contexts/conversion/application/ConvertSpeedUseCase';

const useCase = new ConvertSpeedUseCase(new SpeedConversionService());

describe('ConvertSpeedUseCase', () => {
  it('converts a valid request', () => {
    const r = useCase.execute(100, 'kmh', 'mph');
    expect(isOk(r)).toBe(true);
    if (isOk(r)) expect(r.value.value).toBeCloseTo(62.1371, 4);
  });

  it('rejects negative values', () => {
    const r = useCase.execute(-1, 'kmh', 'mph');
    expect(isErr(r)).toBe(true);
    if (isErr(r)) expect(r.error).toBeInstanceOf(InvalidAmountError);
  });

  it('rejects invalid units', () => {
    const a = useCase.execute(1, 'mach', 'kmh');
    const b = useCase.execute(1, 'kmh', 'mach');
    expect(isErr(a)).toBe(true);
    expect(isErr(b)).toBe(true);
    if (isErr(b)) expect(b.error).toBeInstanceOf(InvalidUnitError);
  });
});
