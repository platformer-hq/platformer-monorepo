import { useSessionStorage } from '@vueuse/core';
import * as v from 'valibot';

export interface AppTestGroupStoreStateUser {
  id: number;
  name: string;
}

export interface AppTestGroupStoreState {
  enabled: boolean;
  /**
   * True if the form holds all the values of the test group, so the loaded data must not
   * overwrite the changes the user made. False until the data of an existing group is loaded.
   */
  filled: boolean;
  title: string;
  url: string;
  platformIds: number[];
  users: AppTestGroupStoreStateUser[];
}

export const useAppTestGroupPageStore = defineStore('app-test-group-page', () => {
  const defaultState = {
    enabled: false,
    filled: false,
    platformIds: [],
    title: '',
    url: '',
    users: [],
  };
  const state = useSessionStorage<AppTestGroupStoreState>('app-test-group-page-state', defaultState, {
    serializer: {
      read(value) {
        return v.parse(
          v.pipe(
            v.string(),
            v.parseJson(),
            v.looseObject({
              enabled: v.boolean(),
              filled: v.fallback(v.boolean(), false),
              platformIds: v.array(v.number()),
              title: v.string(),
              url: v.string(),
              users: v.array(v.object({
                id: v.number(),
                name: v.string(),
              })),
            }),
          ),
          value,
        );
      },
      write: JSON.stringify,
    },
  });

  return {
    enabled: computed(() => state.value.enabled),
    filled: computed(() => state.value.filled),
    platformIds: computed(() => state.value.platformIds),
    reset() {
      state.value = defaultState;
    },
    setEnabled(value: boolean) {
      state.value.enabled = value;
    },
    setFilled(value: boolean) {
      state.value.filled = value;
    },
    setPlatformIds(value: number[]) {
      state.value.platformIds = [...value];
    },
    setTitle(value: string) {
      state.value.title = value;
    },
    setUrl(value: string) {
      state.value.url = value;
    },
    setUsers(value: AppTestGroupStoreStateUser[]) {
      state.value.users = [...value];
    },
    title: computed(() => state.value.title),
    url: computed(() => state.value.url),
    users: computed(() => state.value.users),
  };
});
