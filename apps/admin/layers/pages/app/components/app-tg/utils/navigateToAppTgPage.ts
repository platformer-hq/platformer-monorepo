import type { PageNavOptions } from '~pages/types';

export function navigateToAppTgPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppTgPageNavParams(options), navOptions);
}
