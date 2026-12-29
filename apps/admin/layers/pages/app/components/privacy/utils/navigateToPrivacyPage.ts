import type { PageNavOptions } from '~pages/types';

export function navigateToPrivacyPage(navOptions?: PageNavOptions) {
  return navigateTo(createPrivacyPageNavParams(), navOptions);
}
