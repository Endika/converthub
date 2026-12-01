export class RateNotAvailableError extends Error {
  readonly currency: string;

  constructor(currency: string) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Exchange rate not available for: ${currency}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'RateNotAvailableError';
    this.currency = currency;
  }
}
