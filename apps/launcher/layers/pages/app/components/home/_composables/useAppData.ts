import { Result } from '@workspace/result';

import { AppDataDocument } from '../_api/operations';

export function useAppData(options: {
  params: MaybeRefOrGetter<{
    appId: number;
    timeout?: number;
  } | undefined>;
  onError(error: unknown): void;
}) {
  const { apiGqlRequest } = useApiStore();

  const query = useQuery({
    enabled: () => toValue(options.params)?.appId !== undefined,
    key: [AppDataDocument, toValue(options.params)?.appId || 0],
    async query() {
      const { app } = Result.unwrap(
        await apiGqlRequest(AppDataDocument, { appId: toValue(options.params)?.appId ?? 0 }, {
          timeout: toValue(options.params)?.timeout,
        }),
      );
      return {
        app: app
          ? { splashScreenIconUrl: app.splashScreenIconUrl }
          : undefined,
      };
    },
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    ssrCatchError: true,
  });

  watch(query.error, error => {
    if (error) {
      options.onError(error);
    }
  });

  return query;
}
