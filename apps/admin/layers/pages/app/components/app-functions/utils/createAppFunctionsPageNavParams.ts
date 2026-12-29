export function createAppFunctionsPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppFunctions,
    params: { appId: options.appId },
  };
}
