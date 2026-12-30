import { useQueryCache } from '@pinia/colada';

/**
 * @returns A function that notifies the cached queries of a query event. Each query that handles
 * the event (see `withQueryEvents`) updates or invalidates its own data.
 */
export function useEmitQueryEvent() {
  const queryCache = useQueryCache();

  return <E extends keyof QueryEvents>(name: E, event: QueryEvents[E]) => {
    for (const entry of queryCache.getEntries()) {
      const handler = entry.meta.on?.[name] as (
        | ((event: QueryEvents[E], query: QueryEventTarget<unknown>) => void)
        | undefined
      );
      handler?.(event, {
        invalidate() {
          queryCache.invalidateQueries({ exact: true, key: entry.key });
        },
        setData(updater) {
          const { data } = entry.state.value;
          if (data !== undefined) {
            queryCache.setQueryData(entry.key, updater(data));
          }
        },
      });
    }
  };
}
