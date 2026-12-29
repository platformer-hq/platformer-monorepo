import { Result } from '@workspace/result';

import { AppUrlsPageDataDocument } from '../operations';

export function useAppUrlsPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppUrlsPageDataDocument, appId],
      async query() {
        const { app, platforms } = Result.unwrap(
          await apiGqlRequest(AppUrlsPageDataDocument, { appId }),
        );
        return {
          app: app
            ? {
              role: apiAppRoleToLocal(app.currentUserRole),
              urls: app.urls.map(u => ({
                platformId: u.platform.id,
                url: u.url,
              })),
            }
            : undefined,
          platforms: platforms.map(p => ({
            id: p.id,
            title: p.title,
            vendor: p.vendor.title,
          })),
        };
      },
    }));
  });
}
