import type { PageNavOptions } from '~pages/types';

import { useAppTestGroupPageStore, type AppTestGroupStoreStateUser } from '../_stores/useAppTestGroupPageStore';

export function useNavigateToAppTestGroupPage() {
  const store = useAppTestGroupPageStore();

  return (options: {
    appId: number;
    testGroupId?: number;
    enabled?: boolean;
    title?: string;
    url?: string;
    platformIds?: number[];
    users?: AppTestGroupStoreStateUser[];
  }, navOptions?: PageNavOptions) => {
    store.reset();
    // A new test group has nothing to load.
    store.setFilled(options.testGroupId === undefined);
    store.setEnabled(options.enabled || false);
    store.setTitle(options.title || '');
    store.setUrl(options.url || '');
    store.setPlatformIds(options.platformIds || []);
    store.setUsers(options.users || []);
    return navigateTo(createAppTestGroupPageNavParams(options), navOptions);
  };
}
