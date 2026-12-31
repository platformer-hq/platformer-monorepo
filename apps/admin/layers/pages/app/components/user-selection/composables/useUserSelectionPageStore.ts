import { useSessionStorage } from '@vueuse/core';
import * as v from 'valibot';

export interface UserSelectionPageUser {
  id: number;
  name: string;
}

/**
 * What happens when the user confirms the selection.
 */
export type UserSelectionPageOnConfirm =
  | {
    /**
     * Go back to the page that started the selection. It gets the users with `takeResult`.
     */
    kind: 'return';
    /**
     * Tells the page that the result belongs to it. Must be the same after the page is opened
     * again, so build it from the page name and parameters.
     */
    key: string;
  }
  | {
    /**
     * Replace the selection page with another one, which reads the users from `result`.
     */
    kind: 'navigate-to';
    page: PageNames.AppManagerInvite | PageNames.AppTransferCreate;
    appId: number;
  };

export interface UserSelectionPageRequest {
  /**
   * Find only the users able to receive applications.
   */
  canAcceptAppTransfers?: boolean;
  /**
   * Find only the users able to manage applications.
   */
  canBeInvitedToManage?: boolean;
  /**
   * Users not to find.
   */
  excludedUserIds?: number[];
  /**
   * How many users can be selected if `multiple` is true.
   * @default No limit.
   */
  limit?: number;
  /**
   * Select several users and confirm them with a button. Otherwise, picking a user confirms the
   * selection right away.
   * @default false
   */
  multiple?: boolean;
  onConfirm: UserSelectionPageOnConfirm;
  /**
   * Users selected from the start if `multiple` is true.
   */
  selectedUsers?: UserSelectionPageUser[];
}

interface State {
  request?: UserSelectionPageRequest;
  /**
   * Missing until the user confirms the selection.
   */
  result?: UserSelectionPageUser[];
}

const UserSchema = v.looseObject({ id: v.number(), name: v.string() });
const StateSchema = v.looseObject({
  request: v.optional(v.looseObject({
    canAcceptAppTransfers: v.optional(v.boolean()),
    canBeInvitedToManage: v.optional(v.boolean()),
    excludedUserIds: v.optional(v.array(v.number())),
    limit: v.optional(v.number()),
    multiple: v.optional(v.boolean()),
    onConfirm: v.variant('kind', [
      v.looseObject({ key: v.string(), kind: v.literal('return') }),
      v.looseObject({
        appId: v.number(),
        kind: v.literal('navigate-to'),
        page: v.picklist([PageNames.AppManagerInvite, PageNames.AppTransferCreate]),
      }),
    ]),
    selectedUsers: v.optional(v.array(UserSchema)),
  })),
  result: v.optional(v.array(UserSchema)),
});

/**
 * Passes the request to the user selection page and its result back. Start a selection with
 * `useNavigateToUserSelectionPage`.
 */
export const useUserSelectionPageStore = defineStore('user-selection', () => {
  const state = useSessionStorage<State>('user-selection', {}, {
    serializer: {
      read: value => v.parse(v.pipe(v.string(), v.parseJson(), StateSchema), value),
      write: JSON.stringify,
    },
  });

  return {
    confirm(users: UserSelectionPageUser[]) {
      state.value.result = [...users];
    },
    request: computed(() => state.value.request),
    result: computed(() => state.value.result),
    start(request: UserSelectionPageRequest) {
      state.value = { request };
    },
    /**
     * Returns the users confirmed in the selection with the passed key and forgets them, so the
     * page doesn't apply them again: for example, after a reload.
     * @returns Undefined if the user left without confirming, or the selection has another key.
     */
    takeResult(key: string): UserSelectionPageUser[] | undefined {
      const { request, result } = state.value;
      if (request?.onConfirm.kind !== 'return' || request.onConfirm.key !== key) {
        return;
      }
      state.value.result = undefined;
      return result;
    },
  };
});
