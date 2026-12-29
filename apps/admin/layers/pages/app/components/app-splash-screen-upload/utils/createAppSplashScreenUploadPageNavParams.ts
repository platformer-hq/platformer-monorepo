export function createAppSplashScreenUploadPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppSplashScreenUpload,
    params: { appId: options.appId },
  };
}
