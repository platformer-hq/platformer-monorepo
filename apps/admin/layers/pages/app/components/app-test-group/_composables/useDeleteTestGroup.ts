import { DeleteTestGroupDocument } from '../operations';

export function useDeleteTestGroup(appId: number) {
  const { setData: setAppTestGroupsPageQueryData } = useAppTestGroupsPageQueryMeta();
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
      setAppTestGroupsPageQueryData(appId, prev => (
        prev
          ? { ...prev, testGroups: prev.testGroups.filter(t => t.id !== testGroupId) }
          : prev
      ));
      router.back();
    },
  });
}
