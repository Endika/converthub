export class ExchangeRateFetchError extends Error {
  readonly reason: string;

  constructor(reason: string) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Failed to fetch exchange rates: ${reason}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'ExchangeRateFetchError';
    this.reason = reason;
  }
}
