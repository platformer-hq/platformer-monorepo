import * as fp from 'fp-ts';

import { AppTestGroupsPageDataDocument } from '../operations';

export function useAppTestGroupsPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppTestGroupsPageDataDocument, appId],
      query: throwify(() => {
        return fp.function.pipe(
          apiGqlRequest(AppTestGroupsPageDataDocument, { appId }),
          fp.taskEither.map(({ app }) => (
            app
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
              : null
          )),
        );
      }),
    }));
  });
}
