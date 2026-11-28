export abstract class BaseError extends Error {
  constructor(
    public readonly code: number,
    message: string,
    public readonly path: string[] = [],
  ) {
    super(message);
  }
}
