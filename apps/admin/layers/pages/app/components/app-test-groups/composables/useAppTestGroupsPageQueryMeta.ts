import { Result } from '@workspace/result';

import { AppTestGroupsPageDataDocument } from '../operations';

function toTestGroupItem({ enabled, id, platformIds, title, users }: QueryEventAppTestGroup) {
  return { enabled, id, platformsCount: platformIds.length, title, usersCount: users.length };
}

export function useAppTestGroupsPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => withQueryEvents({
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
    }, {
      appTestGroupCreated(event, query) {
        if (event.appId === appId) {
          query.setData(data => data && {
            ...data,
            testGroups: [...data.testGroups, toTestGroupItem(event.testGroup)],
          });
        }
      },
      appTestGroupDeleted(event, query) {
        if (event.appId === appId) {
          query.setData(data => data && {
            ...data,
            testGroups: data.testGroups.filter(group => group.id !== event.testGroupId),
          });
        }
      },
      appTestGroupUpdated(event, query) {
        if (event.appId === appId) {
          query.setData(data => data && {
            ...data,
            testGroups: data.testGroups.map(group => (
              group.id === event.testGroup.id ? toTestGroupItem(event.testGroup) : group
            )),
          });
        }
      },
    }));
  });
}
