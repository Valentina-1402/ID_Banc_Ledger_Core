export class AppException extends Error {
  constructor(error?: string | Error) {
    if (error instanceof Error) {
      super(error.message);
      this.name = error.name;
      this.stack = error.stack;
    } else {
      super(error ?? 'An error occured.');
    }
  }
}
