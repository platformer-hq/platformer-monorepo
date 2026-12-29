import { AppPrivacy, AppRole } from '@workspace/api/schema';
import { Result } from '@workspace/result';

import { AppsPageDataDocument } from '../operations';

export function useAppsPageQueryMeta() {
  return useNonParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions({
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
    });
  });
}
