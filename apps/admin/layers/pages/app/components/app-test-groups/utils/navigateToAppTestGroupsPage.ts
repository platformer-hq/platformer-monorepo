import type { PageNavOptions } from '~pages/types';

export function navigateToAppTestGroupsPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppTestGroupsPageNavParams(options), navOptions);
}
