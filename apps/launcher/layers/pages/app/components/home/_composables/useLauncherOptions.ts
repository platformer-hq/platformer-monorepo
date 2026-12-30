import * as v from 'valibot';

function positiveIntFromStr() {
  return v.pipe(v.string(), v.transform(Number), v.integer(), v.minValue(1));
}

/**
 * Parses the launcher options from the page query parameters.
 *
 * The options are "pending" until the component is mounted. The page is prerendered without query
 * parameters, so the first client render must not depend on them. Otherwise, it differs from the
 * prerendered markup and hydration fails. If the "init" plugin failed, they stay "pending".
 *
 * The query is taken from the "init" plugin, not from the route: while a prerendered page is being
 * hydrated, Nuxt replaces the route with the prerendered one, which has no query parameters.
 */
export function useLauncherOptions() {
  const { $init } = useNuxtApp();
  const query = shallowRef<Record<string, string>>();

  onMounted(() => {
    if ($init.ok) {
      query.value = $init.data.query;
    }
  });

  return computed(() => {
    if (!query.value) {
      return { kind: 'pending' as const };
    }
    const parseResult = v.safeParse(
      v.looseObject({
        app_id: positiveIntFromStr(),
        // app_id: v.optional(positiveIntFromStr(), '2'),
        fallback_url: v.optional(v.string()),
        init_timeout: v.optional(positiveIntFromStr(), '5000'),
        load_timeout: v.optional(positiveIntFromStr(), '10000'),
        query_lp: v.optional(v.pipe(v.string(), v.transform(val => val === '1')), ''),
      }),
      query.value,
    );
    if (!parseResult.success) {
      return { error: new v.ValiError(parseResult.issues), kind: 'error' as const };
    }
    const { output } = parseResult;
    return {
      kind: 'options' as const,
      options: {
        appId: output.app_id,
        fallbackUrl: output.fallback_url,
        initTimeout: output.init_timeout,
        loadTimeout: output.load_timeout,
        queryLp: output.query_lp,
      },
    };
  });
}
