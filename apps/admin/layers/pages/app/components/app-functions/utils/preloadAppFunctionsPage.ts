export function preloadAppFunctionsPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppFunctionsPageNavParams(options));
}
