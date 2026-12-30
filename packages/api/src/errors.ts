import { errorClassWithData } from 'error-kid';
import { ClientError } from 'graphql-request';
import * as v from 'valibot';

export class ApiGraphQLResponseError extends ClientError {
  constructor(error: ClientError) {
    super(error.response, error.request);
    this.name = 'ApiGraphQLResponseError';
    this.cause = error.cause;
    Object.setPrototypeOf(this, ApiGraphQLResponseError.prototype);
  }

  static is(value: unknown): value is ApiGraphQLResponseError {
    return value instanceof ApiGraphQLResponseError;
  }

  hasErrorWithCode(code: string): boolean {
    const schema = v.looseObject({ code: v.literal(code) });
    return this.response.errors?.some(err => v.is(schema, err.extensions)) || false;
  }
}

export class TimeoutError extends errorClassWithData({
  data: (timeout: number) => ({ timeout }),
  message: (timeout: number) => `Timeout: ${timeout}ms`,
  name: 'TimeoutError',
}) {
}
