export function createManagementInvitePageNavParams(options: {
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
  return {
    name: PageNames.ManagementInvite,
    query: {
      app: JSON.stringify(options.app),
      inviteId: options.inviteId,
      role: options.role,
      sender: JSON.stringify(options.sender),
    },
  };
}
