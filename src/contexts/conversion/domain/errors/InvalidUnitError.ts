export class InvalidUnitError extends Error {
  readonly unit: string;
  readonly category: string;

  constructor(category: string, unit: string) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Invalid ${category} unit: ${unit}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'InvalidUnitError';
    this.unit = unit;
    this.category = category;
  }
}
