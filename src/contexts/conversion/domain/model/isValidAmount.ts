export const isValidAmount = (value: number): boolean =>
  Number.isFinite(value) && value >= 0;
