import { Result } from '@workspace/result';

import { ManagementInvitesPageDataDocument } from '../operations';

export function useManagementInvitesPageQueryMeta() {
  return useNonParametrizedQueryMeta(({ apiGqlRequest }) => defineQueryOptions({
    key: [ManagementInvitesPageDataDocument],
    async query() {
      const { currentUser } = Result.unwrap(
        await apiGqlRequest(ManagementInvitesPageDataDocument, {}),
      );
      return currentUser.managementInvites.map(invite => ({
        ...invite,
        role: apiAppManagementInviteRoleToLocal(invite.role),
      }));
    },
  }));
}
