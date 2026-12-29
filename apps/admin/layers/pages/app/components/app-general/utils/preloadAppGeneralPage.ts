export function preloadAppGeneralPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppGeneralPageNavParams(options));
}
