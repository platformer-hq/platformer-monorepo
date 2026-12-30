import { Result } from '@workspace/result';

import { AppFunctionsDocument } from '../operations';

export function useAppFunctionsPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => withQueryEvents({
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
    }, {
      appFunctionCreated(event, query) {
        if (event.appId === appId) {
          const { enabled, id, name } = event.function;
          query.setData(data => data && {
            ...data,
            functions: [...data.functions, { enabled, id, name }],
          });
        }
      },
      appFunctionDeleted(event, query) {
        if (event.appId === appId) {
          query.setData(data => data && {
            ...data,
            functions: data.functions.filter(fn => fn.id !== event.functionId),
          });
        }
      },
      appFunctionUpdated(event, query) {
        if (event.appId === appId) {
          const { enabled, id, name } = event.function;
          query.setData(data => data && {
            ...data,
            functions: data.functions.map(fn => (fn.id === id ? { enabled, id, name } : fn)),
          });
        }
      },
    }));
  });
}
