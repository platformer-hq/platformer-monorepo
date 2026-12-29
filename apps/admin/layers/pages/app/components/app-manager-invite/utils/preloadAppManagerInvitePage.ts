export function preloadAppManagerInvitePage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppManagerInvitePageNavParams(options));
}
