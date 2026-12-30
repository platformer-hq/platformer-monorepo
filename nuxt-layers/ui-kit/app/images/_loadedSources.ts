/**
 * `src` of images that have already loaded in this session. The browser most likely still has
 * them cached, so they're shown at once, without the placeholder and the fade-in.
 */
export const loadedSources = new Set<string>();
