import type { PageNavOptions } from '~pages/types';

export function navigateToAccountPage(navOptions?: PageNavOptions) {
  return navigateTo(createAccountPageNavParams(), navOptions);
}
