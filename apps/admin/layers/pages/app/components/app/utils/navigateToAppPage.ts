import type { PageNavOptions } from '~pages/types';

export function navigateToAppPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppPageNavParams(options), navOptions);
}
