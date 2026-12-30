/**
 * Kind of a toast. Picks its icon.
 */
export type ToastType = 'error' | 'success';

export interface ToastOptions {
  /**
   * A localized text.
   */
  text: string;
  /**
   * @default 'success'
   */
  type?: ToastType;
}

export interface Toast {
  /**
   * Tells toasts with the same text apart, so a new one replaces the shown one with
   * a transition.
   */
  id: number;
  text: string;
  type: ToastType;
}

const TOAST_DURATION = 3000;

/**
 * The toast shown above the pages. It's rendered by `ToastHost` and outlives navigation, so a
 * page may show one right before leaving.
 *
 * The store has the same id and shape as the one of `ui-kit`, so while an application uses both
 * layers, a toast shown through either of them gets to the only `ToastHost`.
 */
export const useToastsStore = defineStore('toasts', () => {
  const current = shallowRef<Toast>();
  // Heights of the bottom bars shown, by bar: a page transition shows two bars for a moment.
  const bottomBarHeights = shallowRef(new Map<symbol, number>());
  let lastId = 0;
  let hideTimeout: ReturnType<typeof setTimeout> | undefined;

  function hide() {
    clearTimeout(hideTimeout);
    current.value = undefined;
  }

  return {
    /**
     * Height of the highest bottom bar shown, so the toast goes above it. Zero without a bar.
     */
    bottomBarHeight: computed(() => Math.max(0, ...bottomBarHeights.value.values())),
    // A computed rather than the ref itself: Pinia takes returned refs for the state and lets
    // anyone write to them.
    current: computed(() => current.value),
    hide,
    /**
     * Sets the height of a bottom bar, or removes the bar with undefined.
     */
    setBottomBarHeight(bar: symbol, height: number | undefined) {
      const heights = new Map(bottomBarHeights.value);
      if (height === undefined) {
        heights.delete(bar);
      } else {
        heights.set(bar, height);
      }
      bottomBarHeights.value = heights;
    },
    /**
     * Shows a toast for a few seconds. Replaces the one shown.
     */
    show({ text, type = 'success' }: ToastOptions) {
      clearTimeout(hideTimeout);
      current.value = { id: ++lastId, text, type };
      hideTimeout = setTimeout(hide, TOAST_DURATION);
    },
  };
});
