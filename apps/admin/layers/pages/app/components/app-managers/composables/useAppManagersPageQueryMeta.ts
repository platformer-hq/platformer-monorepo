import { Result } from '@workspace/result';

import { AppManagersPageDataDocument } from '../operations';

export function useAppManagersPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppManagersPageDataDocument, appId],
      async query() {
        const { app, currentUser } = Result.unwrap(
          await apiGqlRequest(AppManagersPageDataDocument, { appId }),
        );
        return app
          ? {
            currentUser: {
              id: currentUser.id,
              role: apiAppRoleToLocal(app.currentUserRole),
            },
            invites: app.managementInvites.map(invite => ({
              from: invite.from.name,
              id: invite.id,
              role: apiAppManagementInviteRoleToLocal(invite.role),
              to: {
                id: invite.to.id,
                name: invite.to.name,
              },
            })),
            managers: app.managers.map(manager => ({
              role: apiAppRoleToLocal(manager.role),
              user: {
                id: manager.user.id,
                name: manager.user.name,
              },
            })),
          }
          : null;
      },
    }));
  });
}
