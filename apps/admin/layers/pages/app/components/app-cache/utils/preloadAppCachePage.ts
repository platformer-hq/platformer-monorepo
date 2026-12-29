export function preloadAppCachePage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppCachePageNavParams(options));
}
