import { Result } from '@workspace/result';

import { UpdateTestGroupDocument } from '../operations';

export function useUpdateTestGroup(appId: number) {
  const emitQueryEvent = useEmitQueryEvent();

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
      emitQueryEvent('appTestGroupUpdated', {
        appId,
        testGroup: { enabled, id, platformIds: platforms.map(p => p.id), title, url, users },
      });
    },
  });
}
