import { Result } from '@workspace/result';

import { AppTransferPageDataDocument } from '../operations';

export function useAppTransferPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppTransferPageDataDocument, appId],
      async query() {
        const { app, currentUser } = Result.unwrap(
          await apiGqlRequest(AppTransferPageDataDocument, { appId }),
        );
        return {
          currentUserId: currentUser.id,
          ...(app
            ? {
              currentUserRole: apiAppRoleToLocal(app.currentUserRole),
              transferRequest: app.transferRequest,
            }
            : undefined),
        };
      },
    }));
  });
}
