import { Result } from '@workspace/result';

import { AppTelegramUrlDocument } from '../_api/operations';

export function useAppUrl(options: {
  params: MaybeRefOrGetter<{
    appId: number;
    platform: string;
    initData: string;
    timeout?: number;
  } | undefined>;
  onSuccess(data: {
    app?: { url?: string };
  }): void;
  onError(error: unknown): void;
  onStarted(): void;
}) {
  const { apiGqlRequest } = useApiStore();
  const queryOptions = computed(() => {
    return toValue(options.params) || { appId: 0, initData: '', platform: '' };
  });

  const query = useQuery({
    enabled: () => !!toValue(options.params),
    key: () => [AppTelegramUrlDocument, queryOptions.value],
    async query() {
      const { app } = Result.unwrap(
        await apiGqlRequest(AppTelegramUrlDocument, queryOptions.value, {
          timeout: toValue(options.params)?.timeout,
        }),
      );
      return {
        app: app ? { url: app.telegramUrl || undefined } : undefined,
      };
    },
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });

  watch(query.data, data => {
    if (data) {
      options.onSuccess(data);
    }
  });

  watch(query.error, error => {
    if (error) {
      options.onError(error);
    }
  });

  watch(query.isLoading, (isLoading, prevIsLoading) => {
    if (!prevIsLoading && isLoading) {
      options.onStarted();
    }
  });

  return query;
}
