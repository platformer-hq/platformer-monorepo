export function preloadAppTgLauncherPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppTgLauncherPageNavParams(options));
}
