export function preloadAppManagersPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppManagersPageNavParams(options));
}
