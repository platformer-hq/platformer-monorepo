export function preloadAppTestGroupsPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppTestGroupsPageNavParams(options));
}
