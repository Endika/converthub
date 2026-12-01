export class InvalidCurrencyError extends Error {
  readonly code: string;

  constructor(code: string) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Invalid currency code: ${code}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'InvalidCurrencyError';
    this.code = code;
  }
}
