export function createAppPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.App,
    params: { appId: options.appId },
  };
}
