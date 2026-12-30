import type { DefineQueryOptions } from '@pinia/colada';

/**
 * Events about data that changed on the server, keyed by the event name. A mutation emits an
 * event with `useEmitQueryEvent`, and every query that shows the data decides how to react to it
 * in its own options (see `withQueryEvents`). This way a page never touches the queries of other
 * pages.
 *
 * The payload carries the new values, so a query can update its data without a refetch.
 */
export interface QueryEvents {
  /**
   * The current user created an application.
   */
  appCreated: { appId: number };
  /**
   * The current user deleted an application.
   */
  appDeleted: { appId: number };
  appFunctionCreated: { appId: number; function: QueryEventAppFunction };
  appFunctionDeleted: { appId: number; functionId: number };
  appFunctionUpdated: { appId: number; function: QueryEventAppFunction };
  /**
   * A user was invited to manage an application.
   */
  appManagerInvited: {
    appId: number;
    invite: {
      /**
       * Name of the inviter.
       */
      from: string;
      id: number;
      role: LocalAppManagementInviteRole;
      to: { id: number; name: string };
    };
  };
  appManagerRemoved: { appId: number; userId: number };
  appManagerRoleUpdated: { appId: number; role: LocalAppRole; userId: number };
  /**
   * The icon of the launcher splash screen was uploaded or reset.
   */
  appSplashScreenIconUpdated: {
    appId: number;
    /**
     * Missing if the application uses the default icon.
     */
    iconUrl?: string;
  };
  appTestGroupCreated: { appId: number; testGroup: QueryEventAppTestGroup };
  appTestGroupDeleted: { appId: number; testGroupId: number };
  appTestGroupUpdated: { appId: number; testGroup: QueryEventAppTestGroup };
  /**
   * The current user requested to transfer an application to another user.
   */
  appTransferRequestCreated: {
    appId: number;
    transferRequest: {
      id: number;
      to: { id: number; name: string };
    };
  };
  /**
   * General information about an application was updated.
   */
  appUpdated: { appId: number; privacy: LocalAppPrivacy; title: string };
  /**
   * The current user accepted or declined an invite to manage an application.
   */
  managementInviteResponded: { accepted: boolean; inviteId: number };
  /**
   * The current user accepted or declined a request to become the owner of an application.
   */
  transferRequestResponded: { accepted: boolean; requestId: number };
}

export interface QueryEventAppFunction {
  code: string;
  enabled: boolean;
  id: number;
  name: string;
}

export interface QueryEventAppTestGroup {
  enabled: boolean;
  id: number;
  platformIds: number[];
  title: string;
  url: string;
  users: { id: number; name: string }[];
}

/**
 * The query an event handler reacts on behalf of.
 */
export interface QueryEventTarget<TData> {
  /**
   * Marks the data of the query as stale and refetches it if the query is in use.
   */
  invalidate(): void;
  /**
   * Updates the data of the query. Does nothing if the query has no data yet.
   */
  setData(updater: (data: TData) => TData): void;
}

export type QueryEventHandlers<TData> = {
  [E in keyof QueryEvents]?: (event: QueryEvents[E], query: QueryEventTarget<TData>) => void;
};

declare module '@pinia/colada' {
  interface TypesConfig {
    queryMeta: {
      /**
       * Handlers of the query events. Set them with `withQueryEvents`.
       */
      on?: QueryEventHandlers<unknown>;
    };
  }
}

/**
 * Adds handlers of query events to the query options:
 * ```ts
 * defineQueryOptions((appId: number) => withQueryEvents({ key, query }, {
 *   appUpdated(event, query) {
 *     if (event.appId === appId) {
 *       query.setData(data => ({ ...data, title: event.title }));
 *     }
 *   },
 * }));
 * ```
 * @param options Query options.
 * @param on Handlers of the events about the data the query shows.
 */
export function withQueryEvents<
  TData,
  TError = Error,
  TDataInitial extends TData | undefined = undefined,
>(
  options: DefineQueryOptions<TData, TError, TDataInitial>,
  on: QueryEventHandlers<NoInfer<TData>>,
): DefineQueryOptions<TData, TError, TDataInitial> {
  return {
    ...options,
    // The handlers are functions, which can't be put into the payload of a prerendered page.
    meta: import.meta.client ? { on: on as QueryEventHandlers<unknown> } : {},
  };
}
