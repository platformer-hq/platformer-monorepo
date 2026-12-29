import type { PageNavOptions } from '~pages/types';

export function navigateToTransferRequestsPage(navOptions?: PageNavOptions) {
  return navigateTo(createTransferRequestsPageNavParams(), navOptions);
}
