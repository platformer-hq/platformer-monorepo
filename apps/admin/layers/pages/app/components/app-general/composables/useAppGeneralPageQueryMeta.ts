import { Result } from '@workspace/result';

import { AppGeneralPageDataDocument } from '../operations';

export function useAppGeneralPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => withQueryEvents({
      key: [AppGeneralPageDataDocument, appId],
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
    }, {
      appUpdated(event, query) {
        if (event.appId === appId) {
          query.setData(data => data && { ...data, privacy: event.privacy, title: event.title });
        }
      },
    }));
  });
}
