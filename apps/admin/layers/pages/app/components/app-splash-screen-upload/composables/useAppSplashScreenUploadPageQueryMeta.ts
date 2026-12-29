import { objectPick } from '@vueuse/core';
import { Result } from '@workspace/result';

import { AppSplashScreenUploadPageDataDocument } from '../operations';

export function useAppSplashScreenUploadPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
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
    }));
  });
}
