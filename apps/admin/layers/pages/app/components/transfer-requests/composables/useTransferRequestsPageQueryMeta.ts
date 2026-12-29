import { Result } from '@workspace/result';

import { TransferRequestsPageDataDocument } from '../operations';

export function useTransferRequestsPageQueryMeta() {
  return useNonParametrizedQueryMeta(({ apiGqlRequest }) => defineQueryOptions({
    key: [TransferRequestsPageDataDocument],
    async query() {
      const data = Result.unwrap(await apiGqlRequest(TransferRequestsPageDataDocument, {}));
      return data.currentUser.appTransferRequests;
    },
  }));
}
