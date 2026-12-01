export class PinnedCurrenciesFullError extends Error {
  readonly max: number;

  constructor(max: number) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Cannot pin more than ${max} currencies`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'PinnedCurrenciesFullError';
    this.max = max;
  }
}
