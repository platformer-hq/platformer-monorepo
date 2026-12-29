import type { PageNavOptions } from '~pages/types';

export function navigateToAppTgIntegrationPage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppTgIntegrationPageNavParams(options), navOptions);
}
