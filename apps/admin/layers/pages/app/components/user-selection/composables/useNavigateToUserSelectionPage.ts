import type { PageNavOptions } from '~pages/types';

import { useUserSelectionPageStore, type UserSelectionPageStoreState } from './useUserSelectionPageStore';

export function useNavigateToUserSelectionPage() {
  const store = useUserSelectionPageStore();

  return (options: Partial<UserSelectionPageStoreState> = {}, navOptions?: PageNavOptions) => {
    store.reset();
    store.setAutoConfirmOnLimit(options.autoConfirmOnLimit);
    store.setAlwaysShowConfirm(options.alwaysShowConfirm);
    store.setCanAcceptAppTransfers(options.canAcceptAppTransfers);
    store.setCanBeInvitedToManage(options.canBeInvitedToManage);
    store.setExcludedUserIds(options.excludedUserIds);
    store.setLimit(options.limit);
    store.setNavId(options.navId);
    store.setOnConfirmAction(options.onConfirmAction);
    store.setSelectedUsers(options.selectedUsers);
    return navigateTo(createUserSelectionPageNavParams(), navOptions);
  };
}
