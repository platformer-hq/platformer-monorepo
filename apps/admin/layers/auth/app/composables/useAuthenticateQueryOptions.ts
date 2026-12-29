import { Result } from '@workspace/result';

import { AuthenticateDocument } from './_api/operations';

export function useAuthenticateQueryOptions() {
  const request = useMakeApiGqlRequest();
  const { initDataRaw } = useTmaStore();
  return defineQueryOptions({
    key: [AuthenticateDocument],
    async query() {
      const { authenticateTelegram } = Result.unwrap(
        await request(AuthenticateDocument, { initData: initDataRaw }),
      );
      return {
        expiresAt: new Date(authenticateTelegram.expiresAt),
        token: authenticateTelegram.token,
      };
    },
  });
}
