export function preloadAppTgPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppTgPageNavParams(options));
}
