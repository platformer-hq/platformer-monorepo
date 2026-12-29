import type { PageNavOptions } from '~pages/types';

export function navigateToAppGeneralPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppGeneralPageNavParams(options), navOptions);
}
