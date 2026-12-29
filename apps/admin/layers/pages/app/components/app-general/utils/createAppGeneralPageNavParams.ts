export function createAppGeneralPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppGeneral,
    params: { appId: options.appId },
  };
}
