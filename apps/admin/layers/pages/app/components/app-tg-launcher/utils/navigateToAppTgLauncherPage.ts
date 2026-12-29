import type { PageNavOptions } from '~pages/types';

export function navigateToAppTgLauncherPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppTgLauncherPageNavParams(options), navOptions);
}
