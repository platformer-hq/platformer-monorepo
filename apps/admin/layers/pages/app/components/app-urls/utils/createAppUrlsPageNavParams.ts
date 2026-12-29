export function createAppUrlsPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppUrls,
    params: { appId: options.appId },
  };
}
