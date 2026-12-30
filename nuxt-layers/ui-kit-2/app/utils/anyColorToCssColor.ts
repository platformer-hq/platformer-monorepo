import type { AnyColor } from '~ui-kit-2/types';

import { isKnownColorToken } from './isKnownColorToken';

/**
 * Converts a color to a CSS value: tokens become their CSS variable, other colors are kept as is.
 */
export function anyColorToCssColor(color: AnyColor): string {
  return isKnownColorToken(color) ? `var(--${color}-color)` : color;
}
