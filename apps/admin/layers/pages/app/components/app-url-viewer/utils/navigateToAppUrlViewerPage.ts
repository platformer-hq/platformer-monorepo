import type { PageNavOptions } from '~pages/types';

export function navigateToAppUrlViewerPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppUrlViewerPageNavParams(options), navOptions);
}
