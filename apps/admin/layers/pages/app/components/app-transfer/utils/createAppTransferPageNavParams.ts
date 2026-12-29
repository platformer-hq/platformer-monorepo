export function createAppTransferPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppTransfer,
    params: { appId: options.appId },
  };
}
