import type { PageNavOptions } from '~pages/types';

export function navigateToAppTransferCreatePage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppTransferCreatePageNavParams(options), navOptions);
}
