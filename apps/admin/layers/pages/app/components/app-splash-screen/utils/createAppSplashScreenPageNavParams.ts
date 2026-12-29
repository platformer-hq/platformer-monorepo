export function createAppSplashScreenPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppSplashScreen,
    params: { appId: options.appId },
  };
}
