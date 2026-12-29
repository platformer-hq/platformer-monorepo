import type { PageNavOptions } from '~pages/types';

export function navigateToAppSplashScreenUploadPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppSplashScreenUploadPageNavParams(options), navOptions);
}
