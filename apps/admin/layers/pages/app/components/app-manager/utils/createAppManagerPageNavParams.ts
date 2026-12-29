export function createAppManagerPageNavParams(options: {
  appId: number;
  role: LocalAppRole;
  user: {
    id: number;
    name: string;
  };
}) {
  return {
    name: PageNames.AppManager,
    params: { appId: options.appId },
    query: {
      role: options.role,
      user: JSON.stringify(options.user),
    },
  };
}
