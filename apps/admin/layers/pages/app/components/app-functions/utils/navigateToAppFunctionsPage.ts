import type { PageNavOptions } from '~pages/types';

export function navigateToAppFunctionsPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppFunctionsPageNavParams(options), navOptions);
}
