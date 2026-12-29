export function createAppTestGroupsPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppTestGroups,
    params: { appId: options.appId },
  };
}
