import type { PageNavOptions } from '~pages/types';

export function navigateToAppManagerInvitePage(options: {
  appId: number;
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppManagerInvitePageNavParams(options), navOptions);
}
