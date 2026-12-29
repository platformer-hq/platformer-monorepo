import type { PageNavOptions } from '~pages/types';

export function navigateToAppManagersPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppManagersPageNavParams(options), navOptions);
}
