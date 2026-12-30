import { Result } from '@workspace/result';

import { AppTransferPageDataDocument } from '../operations';

export function useAppTransferPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => withQueryEvents({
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
    }, {
      appTransferRequestCreated(event, query) {
        if (event.appId === appId) {
          query.setData(data => ({ ...data, transferRequest: event.transferRequest }));
        }
      },
    }));
  });
}
