/**
 * Scroll positions of the pages by route name, to restore them when navigating back.
 *
 * The store has the same id and shape as the one of the admin panel, so while it uses both page
 * roots, pages built on either of them share the positions.
 */
export const useScrollStatesStore = defineStore('scroll-states', () => {
  const positions = ref<Partial<Record<string | symbol, number>>>({});

  return {
    get(name: MaybeRefOrGetter<string | symbol>): number | undefined {
      return positions.value[toValue(name)];
    },
    set(name: string | symbol, value: number): void {
      positions.value[name] = value;
    },
  };
});
