export function createAppTgLauncherPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppTgLauncher,
    params: { appId: options.appId },
  };
}
