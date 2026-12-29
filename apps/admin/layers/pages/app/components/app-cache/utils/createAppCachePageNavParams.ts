export function createAppCachePageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppCache,
    params: { appId: options.appId },
  };
}
