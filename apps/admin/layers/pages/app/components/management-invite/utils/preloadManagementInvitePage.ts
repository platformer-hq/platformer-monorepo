export function preloadManagementInvitePage(options: {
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
}) {
  preloadRouteComponents(createManagementInvitePageNavParams(options));
}
