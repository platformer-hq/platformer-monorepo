import type { TypedDocumentNode } from '@graphql-typed-document-node/core';
import { Result } from '@workspace/result';
import {
  request,
  type ClientError,
  type GraphQLClient,
  type RequestExtendedOptions,
  type Variables,
} from 'graphql-request';

import { TimeoutError } from './TimeoutError.js';

export interface GqlRequestOptions<TData, TVars extends Variables> {
  client?: GraphQLClient;
  document: TypedDocumentNode<TData, TVars>;
  variables: TVars;
  timeout?: number;
  signal?: AbortSignal;
}

/**
 * Performs a GraphQL request using specified client.
 * @returns Result with the execution data or the error. The promise never rejects.
 */
export async function gqlRequest<TData, TVars extends Variables, TError = TypeError>(
  {
    client,
    document,
    signal,
    timeout,
    variables,
  }: GqlRequestOptions<TData, TVars>,
): Promise<Result<TData, ClientError | TError>> {
  const controller = new AbortController();
  let timeoutId: number | undefined;
  if (timeout) {
    timeoutId = setTimeout(() => {
      controller.abort(new TimeoutError(timeout));
    }, timeout) as unknown as number;
  }
  if (signal) {
    signal.onabort = () => {
      controller.abort(signal.reason);
    };
  }
  // TODO: Add "retry" option.
  try {
    const options = {
      document,
      signal: controller.signal,
      variables,
    } as unknown as RequestExtendedOptions<TVars, TData>;
    return Result.ok(await (client ? client.request(options) : request(options)));
  } catch (e) {
    return Result.err(e as ClientError | TError);
  } finally {
    clearTimeout(timeoutId);
  }
}
