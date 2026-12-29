export function preloadAppTestGroupPage(options: {
  appId: number;
  testGroupId?: number;
}) {
  preloadRouteComponents(createAppTestGroupPageNavParams(options));
}
