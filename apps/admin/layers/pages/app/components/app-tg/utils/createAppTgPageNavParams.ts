export function createAppTgPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppTg,
    params: { appId: options.appId },
  };
}
