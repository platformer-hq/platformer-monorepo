export function createAppTransferCreatePageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppTransferCreate,
    params: { appId: options.appId },
  };
}
