export function createAppManagerInvitePageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppManagerInvite,
    params: { appId: options.appId },
  };
}
