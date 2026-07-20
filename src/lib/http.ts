// Error carrying an HTTP status, mapped to a response by handle() in api.ts.
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
