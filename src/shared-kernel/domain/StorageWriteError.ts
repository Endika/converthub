export class StorageWriteError extends Error {
  constructor() {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super('Failed to write to storage');
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'StorageWriteError';
  }
}
