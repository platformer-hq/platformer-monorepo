import { Result } from '@workspace/result';

import { AppSplashScreenPageDataDocument } from '../operations';

export function useAppSplashScreenPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppSplashScreenPageDataDocument, appId],
      async query() {
        const data = Result.unwrap(await apiGqlRequest(AppSplashScreenPageDataDocument, { appId }));
        return {
          iconUrl: data.app?.splashScreenIconUrl || undefined,
          // iconUrl: null,
        };
      },
    }));
  });
}
