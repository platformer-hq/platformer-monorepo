import type { HistoryState } from 'vue-router';

const STATE_KEY = 'skipPageTransition';

/**
 * Creates the history state marking its entry to be navigated to without the page transition.
 *
 * The mark holds the path of the entry: replacing an entry copies its state to the new one, and
 * the mark must not apply there.
 */
export function createSkippedPageTransitionState(fullPath: string): HistoryState {
  return { [STATE_KEY]: fullPath };
}

/**
 * @returns True if the history entry was navigated to with `useWithoutPageTransition`.
 */
export function isPageTransitionSkipped(state: HistoryState): boolean {
  return state[STATE_KEY] !== undefined && state[STATE_KEY] === state['current'];
}
