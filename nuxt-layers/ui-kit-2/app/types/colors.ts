import type { KnownColorToken } from '../utils/isKnownColorToken';

/**
 * A color token, a CSS variable of the application, or a literal color for one-off cases. A
 * literal doesn't change between themes, so prefer tokens.
 */
export type AnyColor =
  | KnownColorToken
  | `var(--${string})`
  | `#${string}`
  | `rgb(${string})`
  | `rgba(${string})`
  | 'currentcolor'
  | 'transparent';
