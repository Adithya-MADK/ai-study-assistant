/**
 * An error that is safe to show to the user.
 * `status` is the HTTP status code; `message` is a friendly explanation.
 * Anything that is NOT an AppError is treated as an unexpected 500.
 */
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }
}
