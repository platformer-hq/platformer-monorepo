import type { Platform } from '~ui-kit-2/types';

/**
 * Returns the current platform. It's only known on the client, while pages are prerendered, so
 * call it in event handlers, not for what the first render depends on. Markup and styles tell
 * platforms apart with the `platform` SCSS mixins.
 */
export function getPlatform(): Platform {
  return document.documentElement.dataset['platform'] === 'apple' ? 'apple' : 'common';
}
