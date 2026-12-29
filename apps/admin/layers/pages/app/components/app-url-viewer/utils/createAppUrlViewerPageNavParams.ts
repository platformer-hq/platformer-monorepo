export function createAppUrlViewerPageNavParams(options: {
  appId: number;
}) {
  return {
    name: PageNames.AppUrlViewer,
    params: { appId: options.appId },
  };
}
