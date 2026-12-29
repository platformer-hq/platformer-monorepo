import * as fp from 'fp-ts';

import { AppTestGroupPageDataDocument } from '../operations';

export function useAppTestGroupPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((options: {
      appId: number;
      testGroupId?: number;
    }) => ({
      key: [AppTestGroupPageDataDocument, options.appId, options.testGroupId || 0],
      query: throwify(() => {
        return fp.function.pipe(
          apiGqlRequest(AppTestGroupPageDataDocument, {
            appId: options.appId,
            skipTestGroup: options.testGroupId === undefined,
            testGroupId: options.testGroupId || 0,
          }),
          fp.taskEither.map(({ app, appTestGroup, platforms }) => ({
            currentUserRole: app ? apiAppRoleToLocal(app.currentUserRole) : undefined,
            maxTestGroupsCount: app?.limits.testGroups.maxCount,
            platforms: platforms.map(p => ({ id: p.id, title: p.completeTitle })),
            testGroup: appTestGroup
              ? {
                enabled: appTestGroup.enabled,
                id: appTestGroup.id,
                platformIds: appTestGroup.platforms.map(item => item.id),
                title: appTestGroup.title,
                url: appTestGroup.url,
                users: appTestGroup.users.map(u => ({ id: u.id, name: u.name })),
              }
              : null,
          })),
        );
      }),
    }));
  });
}
