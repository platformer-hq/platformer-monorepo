export function preloadAppTransferPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppTransferPageNavParams(options));
}
