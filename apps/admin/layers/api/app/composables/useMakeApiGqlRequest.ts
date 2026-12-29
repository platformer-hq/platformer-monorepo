import type { TypedDocumentNode } from '@graphql-typed-document-node/core';
import { apiGqlRequest, type ApiGraphQLResponseError } from '@workspace/api';
import type { Result } from '@workspace/result';
import type { Variables } from 'graphql-request';

export type ApiGqlRequestFn = <T, V extends Variables>(
  document: TypedDocumentNode<T, V>,
  variables: V,
) => Promise<Result<T, ApiGraphQLResponseError | TypeError>>;

export function useMakeApiGqlRequest(): ApiGqlRequestFn {
  const store = useApiStore();

  return (document, variables) => {
    return apiGqlRequest({ client: store.client, document, variables });
  };
}
