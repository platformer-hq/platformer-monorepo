export interface ResultOk<D> {
  ok: true;
  data: D;
}

export interface ResultErr<E> {
  ok: false;
  error: E;
}

/**
 * Outcome of an operation that may fail: either the data or the error.
 */
export type Result<D, E> = ResultErr<E> | ResultOk<D>;

/**
 * Utilities to create and process results. Shares the name with the type, so a single import
 * provides both of them.
 */
export const Result = {
  /**
   * @returns A failed result containing the specified error.
   */
  err<E>(error: E): ResultErr<E> {
    return { error, ok: false };
  },
  /**
   * @returns A successful result containing the specified data.
   */
  ok<D>(data: D): ResultOk<D> {
    return { data, ok: true };
  },
  /**
   * Extracts data from the result. Useful for the code expecting errors to be thrown.
   * @returns Result data.
   * @throws The result error if the result is failed.
   */
  unwrap<D>(result: Result<D, unknown>): D {
    if (!result.ok) {
      throw result.error;
    }
    return result.data;
  },
};
