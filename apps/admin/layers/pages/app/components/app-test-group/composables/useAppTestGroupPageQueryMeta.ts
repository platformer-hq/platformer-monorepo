import { Result } from '@workspace/result';

import { AppTestGroupPageDataDocument } from '../operations';

export function useAppTestGroupPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((options: {
      appId: number;
      testGroupId?: number;
    }) => withQueryEvents({
      key: [AppTestGroupPageDataDocument, options.appId, options.testGroupId || 0],
      async query() {
        const { app, appTestGroup, platforms } = Result.unwrap(
          await apiGqlRequest(AppTestGroupPageDataDocument, {
            appId: options.appId,
            skipTestGroup: options.testGroupId === undefined,
            testGroupId: options.testGroupId || 0,
          }),
        );
        return {
          currentUserRole: app ? apiAppRoleToLocal(app.currentUserRole) : undefined,
          maxUsersCount: app?.limits.testGroups.maxUsersCount,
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
        };
      },
    }, {
      appTestGroupUpdated({ testGroup }, query) {
        if (testGroup.id === options.testGroupId) {
          query.setData(data => ({ ...data, testGroup }));
        }
      },
    }));
  });
}
