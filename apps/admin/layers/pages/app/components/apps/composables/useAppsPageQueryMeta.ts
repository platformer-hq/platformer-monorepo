import { AppPrivacy, AppRole } from '@workspace/api/schema';
import { Result } from '@workspace/result';

import { AppsPageDataDocument } from '../operations';

export function useAppsPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions(withQueryEvents({
      key: [AppsPageDataDocument],
      async query() {
        const { currentUser } = Result.unwrap(await apiGqlRequest(AppsPageDataDocument, {}));
        return {
          apps: currentUser.apps.map(({ app, role }) => ({
            id: app.id,
            isPublic: app.privacy === AppPrivacy.Visible,
            role: ({
              [AppRole.Admin]: 'admin',
              [AppRole.Member]: 'member',
              [AppRole.Owner]: 'owner',
            } as const)[role],
            title: app.title,
          })),
          maxOwnedAppsCount: currentUser.limits.maxOwnedAppsCount ?? undefined,
        };
      },
    }, {
      appCreated(_, query) {
        query.invalidate();
      },
      appDeleted(event, query) {
        query.setData(data => ({
          ...data,
          apps: data.apps.filter(app => app.id !== event.appId),
        }));
      },
      appUpdated(event, query) {
        query.setData(data => ({
          ...data,
          apps: data.apps.map(app => (
            app.id === event.appId
              ? { ...app, isPublic: event.privacy === LocalAppPrivacy.Public, title: event.title }
              : app
          )),
        }));
      },
      managementInviteResponded(event, query) {
        if (event.accepted) {
          query.invalidate();
        }
      },
      transferRequestResponded(event, query) {
        if (event.accepted) {
          query.invalidate();
        }
      },
    }));
  });
}
