import { describe, expect, it } from 'vitest';
import { isErr, isOk } from '../../../../../src/shared-kernel/domain/Result';
import { InvalidAmountError } from '../../../../../src/contexts/conversion/domain/errors/InvalidAmountError';
import { InvalidUnitError } from '../../../../../src/contexts/conversion/domain/errors/InvalidUnitError';
import { Speed } from '../../../../../src/contexts/conversion/domain/model/Speed';

describe('Speed', () => {
  it('builds a valid speed', () => {
    const r = Speed.from(100, 'kmh');
    expect(isOk(r)).toBe(true);
    if (isOk(r)) expect(r.value.unit).toBe('kmh');
  });

  it('rejects negative values', () => {
    const r = Speed.from(-10, 'kmh');
    expect(isErr(r)).toBe(true);
    if (isErr(r)) expect(r.error).toBeInstanceOf(InvalidAmountError);
  });

  it('rejects unsupported units', () => {
    const r = Speed.from(10, 'mach');
    expect(isErr(r)).toBe(true);
    if (isErr(r)) expect(r.error).toBeInstanceOf(InvalidUnitError);
  });
});
