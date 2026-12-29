export function preloadAppManagerPage(options: {
  appId: number;
  role: LocalAppRole;
  user: {
    id: number;
    name: string;
  };
}) {
  preloadRouteComponents(createAppManagerPageNavParams(options));
}
