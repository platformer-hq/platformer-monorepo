import type { Result as ResultType } from './result.js';

/**
 * Utilities to create and process results. Shares the name with the type, so a single import
 * provides both of them.
 */
export * as Result from './result.js';

/**
 * Outcome of an operation that may fail: either the data or the error.
 */
// Declared here rather than re-exported: a re-exported type conflicts with the namespace above,
// while a local declaration merges with it.
export type Result<D, E> = ResultType<D, E>;
