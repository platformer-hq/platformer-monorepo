export function createAppTgIntegrationPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppTgIntegration,
    params: { appId: options.appId },
  };
}
