/**
 * Platforms with their own look: "apple" covers iOS, iPadOS and macOS, "common" is everything
 * else. The current one is in the `data-platform` attribute of <html> (see nuxt.config.ts).
 */
export type Platform = 'apple' | 'common';
