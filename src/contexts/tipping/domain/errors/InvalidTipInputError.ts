export type InvalidTipInputField = 'bill' | 'tipPercent' | 'splitBetween';

export class InvalidTipInputError extends Error {
  readonly field: InvalidTipInputField;
  readonly value: number;

  constructor(field: InvalidTipInputField, value: number) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Invalid tip input: ${field}=${value}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'InvalidTipInputError';
    this.field = field;
    this.value = value;
  }
}
