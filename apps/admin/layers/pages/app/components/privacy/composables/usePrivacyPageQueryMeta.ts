import { Result } from '@workspace/result';

import { PrivacyPageDataDocument } from '../operations';

export function usePrivacyPageQueryMeta() {
  return useNonParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions({
      key: [PrivacyPageDataDocument],
      async query() {
        const { currentUser } = Result.unwrap(await apiGqlRequest(PrivacyPageDataDocument, {}));
        return {
          canAcceptAppTransfers: currentUser.canAcceptAppTransfers,
          canBeInvitedToManage: currentUser.canBeInvitedToManage,
        };
      },
    });
  });
}
