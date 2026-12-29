import type { PageNavOptions } from '~pages/types';

export function navigateToAppCachePage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppCachePageNavParams(options), navOptions);
}
