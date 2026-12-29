import { Result } from '@workspace/result';

import { AppGeneralPageDataDocument } from '../operations';

export function useAppGeneralPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppGeneralPageDataDocument],
      async query() {
        const { app } = Result.unwrap(await apiGqlRequest(AppGeneralPageDataDocument, { appId }));
        return app
          ? {
            privacy: apiAppPrivacyToLocal(app.privacy),
            role: apiAppRoleToLocal(app.currentUserRole),
            title: app.title,
          }
          : null;
      },
    }));
  });
}
