export function preloadAppFunctionPage(options: {
  appId: number;
  fnId?: number;
}) {
  preloadRouteComponents(createAppFunctionPageNavParams(options));
}
