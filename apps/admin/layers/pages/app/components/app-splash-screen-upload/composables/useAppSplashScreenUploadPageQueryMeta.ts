import { objectPick } from '@vueuse/core';
import { Result } from '@workspace/result';

import { AppSplashScreenUploadPageDataDocument } from '../operations';

export function useAppSplashScreenUploadPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => withQueryEvents({
      key: [AppSplashScreenUploadPageDataDocument, appId],
      async query() {
        const data = Result.unwrap(
          await apiGqlRequest(AppSplashScreenUploadPageDataDocument, { appId }),
        );
        return {
          iconUrl: data.app?.splashScreenIconUrl || undefined,
          // iconUrl: null,
          rules: objectPick(data.appSplashScreenIconUploadRules.svg, [
            'allowedAttrs',
            'allowedTags',
            'maxSize',
            'xmlns',
          ]),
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
