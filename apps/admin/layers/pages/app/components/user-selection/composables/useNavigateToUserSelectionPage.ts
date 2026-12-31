import type { PageNavOptions } from '~pages/types';

import { useUserSelectionPageStore, type UserSelectionPageRequest } from './useUserSelectionPageStore';

export function useNavigateToUserSelectionPage() {
  const store = useUserSelectionPageStore();

  return (request: UserSelectionPageRequest, navOptions?: PageNavOptions) => {
    store.start(request);
    return navigateTo(createUserSelectionPageNavParams(), navOptions);
  };
}
