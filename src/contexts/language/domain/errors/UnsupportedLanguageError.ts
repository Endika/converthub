export class UnsupportedLanguageError extends Error {
  readonly code: string;

  constructor(code: string) {
    // Stryker disable next-line StringLiteral: message wording is not behaviour
    super(`Unsupported language: ${code}`);
    // Stryker disable next-line StringLiteral: name is only a label; nothing branches on it
    this.name = 'UnsupportedLanguageError';
    this.code = code;
  }
}
