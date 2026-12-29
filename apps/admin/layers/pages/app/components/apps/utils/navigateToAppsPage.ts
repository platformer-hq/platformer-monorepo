import type { PageNavOptions } from '~pages/types';

export function navigateToAppsPage(navOptions?: PageNavOptions) {
  return navigateTo(createAppsPageNavParams(), navOptions);
}
