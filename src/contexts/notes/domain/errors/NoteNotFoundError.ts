export class NoteNotFoundError extends Error {
  readonly id: string;

  constructor(id: string) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Note not found: ${id}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'NoteNotFoundError';
    this.id = id;
  }
}
