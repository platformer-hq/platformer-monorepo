import type { PageNavOptions } from '~pages/types';

export function navigateToAppFunctionPage(options: {
  appId: number;
  fnId?: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppFunctionPageNavParams(options), navOptions);
}
