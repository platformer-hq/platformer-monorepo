export function preloadAppPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppPageNavParams(options));
}
