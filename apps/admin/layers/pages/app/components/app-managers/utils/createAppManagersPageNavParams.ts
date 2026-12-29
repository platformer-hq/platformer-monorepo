export function createAppManagersPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppManagers,
    params: { appId: options.appId },
  };
}
