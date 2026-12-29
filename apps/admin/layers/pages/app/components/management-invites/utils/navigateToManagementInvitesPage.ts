import type { PageNavOptions } from '~pages/types';

export function navigateToManagementInvitesPage(navOptions?: PageNavOptions) {
  return navigateTo(createManagementInvitesPageNavParams(), navOptions);
}
