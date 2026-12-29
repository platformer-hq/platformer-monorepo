import type { PageNavOptions } from '~pages/types';

export function navigateToAppTransferPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppTransferPageNavParams(options), navOptions);
}
