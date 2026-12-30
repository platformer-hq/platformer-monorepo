import { Result } from '@workspace/result';

import { AppSplashScreenPageDataDocument } from '../operations';

export function useAppSplashScreenPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => withQueryEvents({
      key: [AppSplashScreenPageDataDocument, appId],
      async query() {
        const data = Result.unwrap(await apiGqlRequest(AppSplashScreenPageDataDocument, { appId }));
        return {
          iconUrl: data.app?.splashScreenIconUrl || undefined,
          // iconUrl: null,
        };
      },
    }, {
      appSplashScreenIconUpdated(event, query) {
        if (event.appId === appId) {
          query.setData(data => ({ ...data, iconUrl: event.iconUrl }));
        }
      },
    }));
  });
}
