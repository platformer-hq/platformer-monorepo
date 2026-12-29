import type { PageNavOptions } from '~pages/types';

export function navigateToCreateAppPage(navOptions?: PageNavOptions) {
  return navigateTo(createCreateAppPageNavParams(), navOptions);
}
