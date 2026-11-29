/**
 * An `Error` that keeps its English `message` (for logs and tests) and also
 * carries the translation `key` and `params`, so the UI can show it in the
 * current language.
 */
export class TranslatableError extends Error {
  constructor(
    message: string,
    readonly key: string,
    readonly params: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'TranslatableError';
  }
}
