import { Result } from '@workspace/result';

import { AppTgIntegrationPageDataDocument } from '../operations';

export function useAppTgIntegrationPageQueryMeta() {
  return useQueryMeta(({ apiGqlRequest }) => {
    return defineQueryOptions((appId: number) => ({
      key: [AppTgIntegrationPageDataDocument, appId],
      async query() {
        const { app } = Result.unwrap(
          await apiGqlRequest(AppTgIntegrationPageDataDocument, { appId }),
        );
        return app
          ? {
            botId: app.telegramBotID || undefined,
            role: apiAppRoleToLocal(app.currentUserRole),
          }
          : null;
      },
    }));
  });
}
