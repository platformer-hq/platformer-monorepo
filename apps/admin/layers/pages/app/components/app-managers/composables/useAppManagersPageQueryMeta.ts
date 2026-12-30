import { Result } from '@workspace/result';

import { AppManagersPageDataDocument } from '../operations';

export function useAppManagersPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => withQueryEvents({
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
    }, {
      appManagerInvited(event, query) {
        if (event.appId === appId) {
          query.setData(data => data && { ...data, invites: [...data.invites, event.invite] });
        }
      },
      appManagerRemoved(event, query) {
        if (event.appId === appId) {
          query.setData(data => data && {
            ...data,
            managers: data.managers.filter(manager => manager.user.id !== event.userId),
          });
        }
      },
      appManagerRoleUpdated(event, query) {
        if (event.appId === appId) {
          query.setData(data => data && {
            ...data,
            managers: data.managers.map(manager => (
              manager.user.id === event.userId ? { ...manager, role: event.role } : manager
            )),
          });
        }
      },
    }));
  });
}
