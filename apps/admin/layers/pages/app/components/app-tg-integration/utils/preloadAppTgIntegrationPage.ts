export function preloadAppTgIntegrationPage(options: {
  appId: number;
}) {
  preloadRouteComponents(createAppTgIntegrationPageNavParams(options));
}
