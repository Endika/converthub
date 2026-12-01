export class InvalidAmountError extends Error {
  readonly amount: number;

  constructor(amount: number) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Invalid amount: ${amount}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'InvalidAmountError';
    this.amount = amount;
  }
}
