export class NotesFullError extends Error {
  readonly max: number;

  constructor(max: number) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Cannot add more than ${max} notes`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'NotesFullError';
    this.max = max;
  }
}
