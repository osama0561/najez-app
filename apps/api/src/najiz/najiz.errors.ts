export class NajizError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "NajizError";
  }
}

export class NajizAuthError extends NajizError {
  constructor(message: string, cause?: unknown) {
    super(message, cause);
    this.name = "NajizAuthError";
  }
}

export class NajizNotFoundError extends NajizError {
  constructor(message: string) {
    super(message);
    this.name = "NajizNotFoundError";
  }
}
