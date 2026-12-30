import type { RouterConfig } from '@nuxt/schema';
import { createMemoryHistory } from 'vue-router';

export default <RouterConfig>{
  // The launcher has a single page, so the router has no reason to touch the URL. With the web
  // history, it writes the hash back decoded, which breaks launch parameters passed there, and the
  // launcher can't start after the page reload.
  history: createMemoryHistory,
  scrollBehavior() {
    // We completely disable scroll restoration as we want to have a manual control.
    return false;
  },
};
