import { DeleteTestGroupDocument } from '../operations';

export function useDeleteTestGroup(appId: number) {
  const emitQueryEvent = useEmitQueryEvent();
  const router = useRouter();

  return useResultMutation({
    key: [DeleteTestGroupDocument],
    mutation(options: { testGroupId: number }, { apiGqlRequest }) {
      return apiGqlRequest(DeleteTestGroupDocument, { testGroupId: options.testGroupId });
    },
    onError() {
      hapticNotificationOccurred('error');
    },
    onSuccess(_, { testGroupId }) {
      hapticNotificationOccurred('success');
      emitQueryEvent('appTestGroupDeleted', { appId, testGroupId });
      router.back();
    },
  });
}
