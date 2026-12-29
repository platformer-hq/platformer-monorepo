import { Result } from '@workspace/result';

import { AppTestGroupsPageDataDocument } from '../operations';

export function useAppTestGroupsPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppTestGroupsPageDataDocument, appId],
      async query() {
        const { app } = Result.unwrap(
          await apiGqlRequest(AppTestGroupsPageDataDocument, { appId }),
        );
        return app
          ? {
            currentUserRole: apiAppRoleToLocal(app.currentUserRole),
            maxTestGroupsCount: app.limits.testGroups.maxCount,
            testGroups: app.testGroups.map(group => ({
              enabled: group.enabled,
              id: group.id,
              platformsCount: group.platforms.length,
              title: group.title,
              usersCount: group.users.length,
            })),
          }
          : null;
      },
    }));
  });
}
