export function preloadAppUrlViewerPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppUrlViewerPageNavParams(options));
}
