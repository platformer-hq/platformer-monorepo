import type { PageNavOptions } from '~pages/types';

export function navigateToAppSplashScreenPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppSplashScreenPageNavParams(options), navOptions);
}
