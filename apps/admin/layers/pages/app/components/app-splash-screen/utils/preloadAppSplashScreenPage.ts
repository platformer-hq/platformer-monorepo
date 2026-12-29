export function preloadAppSplashScreenPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppSplashScreenPageNavParams(options));
}
