export class InvalidSizeError extends Error {
  readonly category: string;
  readonly region: string;
  readonly size: string;

  constructor(category: string, region: string, size: string) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Size '${size}' not found in ${category}/${region}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'InvalidSizeError';
    this.category = category;
    this.region = region;
    this.size = size;
  }
}
