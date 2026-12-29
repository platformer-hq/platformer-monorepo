export function preloadAppUrlsPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppUrlsPageNavParams(options));
}
