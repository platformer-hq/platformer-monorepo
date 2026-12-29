import { Result } from '@workspace/result';

interface Options<
  TData,
  TVars,
  TError,
  TContext extends Record<never, never>,
> extends Omit<UseMutationEnhancedOptions<TData, TVars, TError, TContext>, 'mutation'> {
  mutation: (
    ...args: Parameters<UseMutationEnhancedOptions<TData, TVars, TError, TContext>['mutation']>
  ) => Promise<Result<TData, TError>>;
}

/**
 * @param options `useMutation` options with `mutation` returning a promise with `Result`.
 * @returns A mutation with `apiGqlRequest` set in the mutation context.
 */
export function useResultMutation<
  TData,
  TVars = void,
  TError = Error,
  TContext extends Record<never, never> = object,
>(options: Options<TData, TVars, TError, TContext>) {
  return useMutationEnhanced<TData, TVars, TError, TContext>({
    ...options,
    async mutation(vars, context) {
      return Result.unwrap(await options.mutation(vars, context));
    },
  });
}
