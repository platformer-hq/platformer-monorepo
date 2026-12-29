import { Result } from '@workspace/result';

import { AppCachePageDataDocument } from '../operations';

export function useAppCachePageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppCachePageDataDocument, appId],
      async query() {
        const { app } = Result.unwrap(
          await apiGqlRequest(AppCachePageDataDocument, { appID: appId }),
        );
        return app
          ? {
            urlsCacheResetAt: app.urlsCacheResetAt
              ? new Date(app.urlsCacheResetAt)
              : undefined,
          }
          : null;
      },
    }));
  });
}
