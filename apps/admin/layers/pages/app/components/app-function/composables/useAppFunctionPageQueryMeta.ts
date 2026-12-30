import { Result } from '@workspace/result';

import { AppFunctionsPageDataDocument } from '../operations';

export function useAppFunctionPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((options: { appId: number; fnId?: number }) => withQueryEvents({
      key: [AppFunctionsPageDataDocument, options.appId, options.fnId || 0],
      async query() {
        const { app, appFunction } = Result.unwrap(
          await apiGqlRequest(AppFunctionsPageDataDocument, {
            appId: options.appId,
            funcId: options.fnId || 0,
            skipFuncData: options.fnId === undefined,
          }),
        );
        return app
          ? {
            currentUserRole: apiAppRoleToLocal(app.currentUserRole),
            function: appFunction
              ? {
                code: appFunction.code,
                enabled: appFunction.enabled,
                id: appFunction.id,
                name: appFunction.name,
              }
              : null,
            limits: {
              maxCodeLength: app.limits.functions.maxCodeLength || undefined,
              maxNameLength: app.limits.functions.maxNameLength || undefined,
            },
          }
          : null;
      },
    }, {
      appFunctionUpdated(event, query) {
        if (event.function.id === options.fnId) {
          query.setData(data => data && { ...data, function: event.function });
        }
      },
    }));
  });
}
