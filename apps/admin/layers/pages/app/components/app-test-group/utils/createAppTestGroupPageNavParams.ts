export function createAppTestGroupPageNavParams(options: {
  appId: number;
  testGroupId?: number;
}) {
  return {
    name: PageNames.AppTestGroup,
    params: { appId: options.appId },
    query: { testGroupId: options.testGroupId },
  };
}
