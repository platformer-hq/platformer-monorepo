import { Result } from '@workspace/result';

import { ManagementInvitesPageDataDocument } from '../operations';

export function useManagementInvitesPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => defineQueryOptions(withQueryEvents({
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
  }, {
    managementInviteResponded(event, query) {
      query.setData(data => data.filter(item => item.id !== event.inviteId));
    },
  })));
}
