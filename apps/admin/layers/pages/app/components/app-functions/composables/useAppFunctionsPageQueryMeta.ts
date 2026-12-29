import { Result } from '@workspace/result';

import { AppFunctionsDocument } from '../operations';

export function useAppFunctionsPageQueryMeta() {
  return useParametrizedQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppFunctionsDocument, appId],
      async query() {
        const data = Result.unwrap(await apiGqlRequest(AppFunctionsDocument, { appId }));
        return data.app
          ? ({
            currentUserRole: apiAppRoleToLocal(data.app.currentUserRole),
            functions: data.app.functions.map(fn => ({
              enabled: fn.enabled,
              id: fn.id,
              name: fn.name,
            })),
            maxFunctionsCount: data.app.limits.functions.maxCount,
          })
          : null;
      },
    }));
  });
}
