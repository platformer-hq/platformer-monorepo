export function preloadAppTransferCreatePage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppTransferCreatePageNavParams(options));
}
