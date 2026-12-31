import { Result } from '@workspace/result';

import { UpdateTestGroupDocument } from '../operations';

export function useUpdateTestGroup(appId: number, options: {
  onUpdated(testGroup: QueryEventAppTestGroup): void;
}) {
  const emitQueryEvent = useEmitQueryEvent();

  return useResultMutation({
    key: [UpdateTestGroupDocument],
    async mutation(variables: {
      testGroupId: number;
      title: string;
      enabled: boolean;
      url: string;
      platformIds: number[];
      userIds: number[];
    }, { apiGqlRequest }) {
      const result = await apiGqlRequest(UpdateTestGroupDocument, {
        enabled: variables.enabled,
        platformIds: variables.platformIds,
        testGroupId: variables.testGroupId,
        title: variables.title,
        url: variables.url,
        userIds: variables.userIds,
      });
      return result.ok ? Result.ok(result.data.updateAppTestGroup) : result;
    },
    onError() {
      hapticNotificationOccurred('error');
    },
    onSuccess({ enabled, id, platforms, title, url, users }) {
      hapticNotificationOccurred('success');
      const testGroup = {
        enabled,
        id,
        platformIds: platforms.map(p => p.id),
        title,
        url,
        users,
      };
      emitQueryEvent('appTestGroupUpdated', { appId, testGroup });
      options.onUpdated(testGroup);
    },
  });
}
