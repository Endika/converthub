export class RateNotFoundError extends Error {
  readonly currency: string;

  constructor(currency: string) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Rate not found for currency: ${currency}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'RateNotFoundError';
    this.currency = currency;
  }
}
