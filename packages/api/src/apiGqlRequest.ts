import type { GqlRequestOptions } from '@workspace/graphql';
import { gqlRequest } from '@workspace/graphql';
import { Result } from '@workspace/result';
import { ClientError, type Variables } from 'graphql-request';

import { ApiGraphQLResponseError } from './ApiGraphQLResponseError.js';

/**
 * Performs a GraphQL request using specified client.
 * @returns Result with the execution data or the error. The promise never rejects.
 */
export async function apiGqlRequest<TData, TVars extends Variables, TError = TypeError>(
  options: GqlRequestOptions<TData, TVars>,
): Promise<Result<TData, ApiGraphQLResponseError | TError>> {
  const result = await gqlRequest<TData, TVars, TError>(options);
  if (result.ok) {
    return result;
  }
  const { error } = result;
  return Result.err(error instanceof ClientError ? new ApiGraphQLResponseError(error) : error);
}
