import type { PageNavOptions } from '~pages/types';

export function navigateToManagementInvitePage(options: {
  app: {
    id: number;
    title: string;
  };
  inviteId: number;
  role: LocalAppManagementInviteRole;
  sender: {
    id: number;
    name: string;
  };
}, navOptions?: PageNavOptions) {
  return navigateTo(createManagementInvitePageNavParams(options), navOptions);
}
