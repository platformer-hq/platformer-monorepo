import { type DefineQueryOptionsTagged, useQueryCache } from '@pinia/colada';

export type UseQueryMetaCreateOptionsFn<R> = (context: {
  apiGqlRequest: ApiGqlRequestFn;
}) => R;

export type UseQueryMetaSetDataUpdaterHook<TData, TDataInitial> =
  ((data: TData | Exclude<TDataInitial, undefined>) => (
    | TData
    | Exclude<TDataInitial, undefined>
  ));
export type UseQueryMetaSetDataUpdater<TData, TDataInitial> = (
  | TData
  | Exclude<TDataInitial, undefined>
  | UseQueryMetaSetDataUpdaterHook<TData, TDataInitial>
);

/**
 * Creates options of a query without parameters along with the utilities to work with its cache.
 */
export function useQueryMeta<
  TData = unknown,
  TError = Error,
  TDataInitial extends TData | undefined = undefined,
>(
  createOptions: UseQueryMetaCreateOptionsFn<
    DefineQueryOptionsTagged<TData, TError, TDataInitial>
  >,
): {
  options: DefineQueryOptionsTagged<TData, TError, TDataInitial>;
  setData(updater: UseQueryMetaSetDataUpdater<TData, TDataInitial>): void;
  invalidate(): void;
  getData(): TData | TDataInitial | undefined;
};

/**
 * Creates options of a parametrized query along with the utilities to work with its cache.
 */
export function useQueryMeta<
  Params,
  TData = unknown,
  TError = Error,
  TDataInitial extends TData | undefined = undefined,
>(
  createOptions: UseQueryMetaCreateOptionsFn<
    (params: Params) => DefineQueryOptionsTagged<TData, TError, TDataInitial>
  >,
): {
  options(params: Params): DefineQueryOptionsTagged<TData, TError, TDataInitial>;
  setData(params: Params, updater: UseQueryMetaSetDataUpdater<TData, TDataInitial>): void;
  invalidate(params: Params): void;
  getData(params: Params): TData | TDataInitial | undefined;
};

export function useQueryMeta<
  Params,
  TData,
  TError,
  TDataInitial extends TData | undefined,
>(
  createOptions: UseQueryMetaCreateOptionsFn<
    | DefineQueryOptionsTagged<TData, TError, TDataInitial>
    | ((params: Params) => DefineQueryOptionsTagged<TData, TError, TDataInitial>)
  >,
) {
  type Options = DefineQueryOptionsTagged<TData, TError, TDataInitial>;
  type Updater = UseQueryMetaSetDataUpdater<TData, TDataInitial>;

  const apiGqlRequest = useMakeApiGqlRequest();
  const queryCache = useQueryCache();
  const options = createOptions({ apiGqlRequest });

  function getData({ key }: Options) {
    return queryCache.getQueryData(key);
  }

  function invalidate({ key }: Options) {
    queryCache.invalidateQueries({ key });
  }

  function setData({ key }: Options, updater: Updater) {
    if (typeof updater !== 'function') {
      queryCache.setQueryData(key, updater);
      return;
    }
    const prev = queryCache.getQueryData(key);
    if (prev !== undefined) {
      queryCache.setQueryData(key, () => {
        return (updater as UseQueryMetaSetDataUpdaterHook<TData, TDataInitial>)(prev);
      });
    }
  }

  if (typeof options === 'function') {
    return {
      getData: (params: Params) => getData(options(params)),
      invalidate: (params: Params) => invalidate(options(params)),
      options,
      setData: (params: Params, updater: Updater) => setData(options(params), updater),
    };
  }

  return {
    getData: () => getData(options),
    invalidate: () => invalidate(options),
    options,
    setData: (updater: Updater) => setData(options, updater),
  };
}
