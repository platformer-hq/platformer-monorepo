export function preloadAppSplashScreenUploadPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppSplashScreenUploadPageNavParams(options));
}
