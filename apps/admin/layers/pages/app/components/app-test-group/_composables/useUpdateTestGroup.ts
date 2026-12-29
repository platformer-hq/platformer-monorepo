import { Result } from '@workspace/result';

import { UpdateTestGroupDocument } from '../operations';

export function useUpdateTestGroup(appId: number) {
  const { setData: setAppTestGroupPageQueryData } = useAppTestGroupPageQueryMeta();
  const { setData: setAppTestGroupsPageQueryData } = useAppTestGroupsPageQueryMeta();

  return useResultMutation({
    key: [UpdateTestGroupDocument],
    async mutation(options: {
      testGroupId: number;
      title: string;
      enabled: boolean;
      url: string;
      platformIds: number[];
      userIds: number[];
    }, { apiGqlRequest }) {
      const result = await apiGqlRequest(UpdateTestGroupDocument, {
        enabled: options.enabled,
        platformIds: options.platformIds,
        testGroupId: options.testGroupId,
        title: options.title,
        url: options.url,
        userIds: options.userIds,
      });
      return result.ok ? Result.ok(result.data.updateAppTestGroup) : result;
    },
    onError() {
      hapticNotificationOccurred('error');
    },
    onSuccess({ enabled, id, platforms, title, url, users }) {
      hapticNotificationOccurred('success');

      // Update test groups page data.
      setAppTestGroupsPageQueryData(appId, prev => (
        prev
          ? {
            ...prev,
            testGroups: prev.testGroups.map(t => (
              t.id === id
                ? {
                  ...t,
                  enabled,
                  platformsCount: platforms.length,
                  title,
                  url,
                  usersCount: users.length,
                }
                : t
            )),
          }
          : prev
      ));

      // Update existing test group page data.
      setAppTestGroupPageQueryData({ appId, testGroupId: id }, prev => ({
        ...prev,
        testGroup: { enabled, id, platformIds: platforms.map(p => p.id), title, url, users },
      }));
    },
  });
}
