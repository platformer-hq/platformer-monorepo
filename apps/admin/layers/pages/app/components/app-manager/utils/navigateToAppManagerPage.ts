import type { PageNavOptions } from '~pages/types';

export function navigateToAppManagerPage(options: {
  appId: number;
  role: LocalAppRole;
  user: {
    id: number;
    name: string;
  };
}, navOptions?: PageNavOptions) {
  return navigateTo(createAppManagerPageNavParams(options), navOptions);
}
